import numpy as np,json,subprocess,sys,os
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
import lukis
N=1400; K=N/1000; yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
rng=np.random.default_rng(7)
def hx(c): return np.array([int(c[i:i+2],16) for i in (1,3,5)],np.float32)/255
def hingar(s,a): n=nd.gaussian_filter(rng.standard_normal((N,N)).astype(np.float32),s); return a*n/n.std()
def poligon(v,r):   # bucu dibulatkan
    o=[]; n=len(v)
    for i in range(n):
        a,b,c=(np.array(v[(i+k)%n],float) for k in (-1,0,1)); u=(a-b)/np.linalg.norm(a-b); w=(c-b)/np.linalg.norm(c-b)
        t=np.arccos(np.clip(u@w,-1,1))/2; L=r/np.tan(t); p,q=b+u*L,b+w*L
        for s in np.linspace(0,1,40): o.append((1-s)**2*p*1+2*s*(1-s)*b+s*s*q)
    o=np.array(o)*K; L=[];
    for i in range(len(o)):
        a,b=o[i],o[(i+1)%len(o)]; m=max(1,int(np.linalg.norm(b-a)/1.5)); L+= [a+(b-a)*k/m for k in range(m)]
    return np.array(L)
def dalam(P):
    from PIL import ImageDraw
    im=Image.new('L',(N,N)); ImageDraw.Draw(im).polygon([tuple(x) for x in P],fill=255); return np.asarray(im)>0
def tenun(warna,kuat=1.0,p=12.5):
    """Kain twill: rusuk serong halus yang terputus-putus, seperti lencana Basikal."""
    a=np.deg2rad(-27); u=xx*np.cos(a)+yy*np.sin(a); v=-xx*np.sin(a)+yy*np.cos(a)
    baris=np.floor(v/p); f=v/p-baris; r=np.sin(np.pi*f)**.7
    fasa=(u/30+baris*.37)%1; sambung=.52+.48*np.clip(np.sin(np.pi*fasa)*2.6,0,1)
    acak=rng.uniform(-1,1,4000)[(baris.astype(int)*7+np.floor(u/30+baris*.37).astype(int)*131)%4000]
    b=1.02+kuat*(.46*(r*sambung-.58)+.07*acak)+hingar(1.2,.018)+hingar(60,.025)
    return np.clip(hx(warna)[None,None]*b[...,None]+np.clip(b-1.12,0,1)[...,None]*.35,0,1)
def satin(warna,m,sudut,p=6.2):
    a=np.deg2rad(sudut); u=xx*np.cos(a)+yy*np.sin(a); v=-xx*np.sin(a)+yy*np.cos(a); baris=np.floor(v/p); r=np.sin(np.pi*(v/p-baris))
    acak=rng.uniform(-1,1,3000)[baris.astype(int)%3000]; d=nd.distance_transform_edt(m); h=np.sqrt(np.clip(d/(11*K),0,1)); gy,gx=np.gradient(nd.gaussian_filter(h,2.2))
    b=.84+.16*h+.17*(r-.6)+.05*acak+(gx*.7+gy*1.0)*2.6
    return np.clip(hx(warna)[None,None]*b[...,None]+np.clip(b-1.08,0,1)[...,None]*.4,0,1)
def bergerigi(m,sudut,p=6.2,a=2.2):   # hujung benang tidak rata
    t=np.deg2rad(sudut); v=-xx*np.sin(t)+yy*np.cos(t); j=rng.uniform(-a,a,3000)[np.floor(v/p).astype(int)%3000]
    return nd.map_coordinates(m,[yy+j*np.sin(t),xx+j*np.cos(t)],order=1,mode='nearest')
def bayang(im,m,dx,dy,s,k):
    q=nd.gaussian_filter(nd.shift(m,(dy,dx),order=1),s)*k; return im*(1-q[...,None])
def tampal(im,lap,m): m=m[...,None]; return im*(1-m)+lap*m
def topeng(L,nama):
    J=[dict(svg=s,fail=f'/tmp/m_{nama}_{i}.png') for i,(_,_,s) in enumerate(L)]
    f=f'm_{nama}.json'; json.dump(J,open(f,'w')); subprocess.run(['node','topeng.js',f],check=True); o=[np.asarray(Image.open(j['fail']).convert('L'),np.float32)/255 for j in J]
    [os.remove(j['fail']) for j in J]; os.remove(f); return o
def buat(nama):
    B=lukis.SEMUA[nama](); bentuk=B.get('bentuk',[(500,8),(992,500),(500,992),(8,500)]); bul=B.get('bulat',92); W=B.get('tebal',64)*K
    P=poligon(bentuk,bul); isi=dalam(P); d=nd.distance_transform_edt(isi); luar=nd.distance_transform_edt(~isi)
    im=tenun(B['dasar'])
    for g in B.get('latar',[]):
        m=topeng([g],nama+'g')[0]; im=tampal(im,tenun(g[1]),m)
    lam=B.get('lambang',lukis.lambang()); L=B.get('ikon',[])+B.get('atas',[])+lam; M=topeng(L,nama); ni=len(B.get('ikon',[])); na=len(B.get('atas',[]))
    if ni:   # garis hitam mengelilingi ikon
        s=np.max(M[:ni],axis=0); o=np.clip(1.0-(nd.distance_transform_edt(s<.5)-10*K),0,1); o=bergerigi(o,20); im=bayang(im,o,3,5,5,.42); im=tampal(im,satin('#17181C',o>.5,20),o)
    for i,((j,w,_),m) in enumerate(zip(L,M)):
        sud=-27 if j=='isi' else (62 if i<ni+na else 78)
        m=bergerigi(m,sud,a=2.4 if i<ni+na else 1.2)
        if i>=ni: im=bayang(im,m,2,3.5,3.2,.5)
        im=tampal(im,tenun(w,.9,10.5 if i<ni+na else 7) if j=='isi' else satin(w,m>.5,sud,6.2 if i<ni+na else 4.6),m)
    # jahitan tepi (merrow)
    T=cKDTree(P); jalur=(d<W+14)&isi|(luar<9)&~isi; ys,xs=np.nonzero(jalur); _,ix=T.query(np.c_[xs,ys].astype(float)); jum=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; pj=jum[-1]+np.linalg.norm(P[0]-P[-1])
    # sempadan dalam: bucu bulat sendiri
    md=np.mean(bentuk,axis=0); kecil=B.get('kecil',(W/K)*1.414 if bul>40 else (W/K)*1.7); Q=poligon([tuple(md+(np.array(v)-md)*(1-kecil/np.linalg.norm(np.array(v)-md)*1.0)) for v in bentuk],bul*.78 if bul>40 else 16); dl=dalam(Q); Ld=nd.distance_transform_edt(~dl).astype(np.float32); Ld[dl]=-nd.distance_transform_edt(dl)[dl]
    jalur=isi&(Ld>-8)|(luar<9)&~isi; ys,xs=np.nonzero(jalur); _,ix=T.query(np.c_[xs,ys].astype(float))
    S=np.zeros((N,N),np.float32); S[ys,xs]=jum[ix]; D=np.where(isi,d,-luar).astype(np.float32); nT=round(pj/(11.5)); f=S/pj*nT+D/W*1.6; b=np.floor(f); r=np.sin(np.pi*(f-b))
    ac=rng.uniform(-1,1,nT+9); a=ac[b.astype(int)%nT]; Wd=np.where(np.isfinite(Ld),D+Ld,W); W2=Wd+a*2.2; D2=D+2.0*np.roll(ac,3)[b.astype(int)%nT]
    t=np.clip(D2/W2,0,1); prof=np.sqrt(np.clip(1-(2*t-1)**2,0,1)); g=np.clip(D2+1,0,1)*np.clip(W2-D2,0,1)*jalur
    gy,gx=np.gradient(nd.gaussian_filter(prof*W*.5*(g>0),3)); cahaya=np.clip((gx*.55+gy*.85),-1.2,1.2)*.13
    k=.60+.40*prof+cahaya+(.13+.24*t**2)*(r-.62)+.045*a+hingar(1.1,.02)
    kilat=np.clip(prof-.86,0,1)*1.3*(r>.75)*(rng.uniform(0,1,(N,N))>.55)
    im=bayang(im,g,2,4,7,.5); c=np.clip(hx(B['tepi'])[None,None]*k[...,None]+(np.clip(k-1.02,0,1)*.5+nd.gaussian_filter(kilat.astype(np.float32),.8)*.35)[...,None],0,1); im=tampal(im,c,g)
    A=np.maximum(g,(isi&(d>W*.4)).astype(np.float32)); A=nd.gaussian_filter(A,.7)
    o=Image.fromarray((np.dstack([np.clip(im,0,1),A])*255).astype(np.uint8),'RGBA'); x0,y0,x1,y1=o.getbbox(); o=o.crop((max(0,x0-4),max(0,y0-4),min(N,x1+4),min(N,y1+4))); o=o.resize((round(o.width*.65),round(o.height*.65)),Image.LANCZOS); o.save(f'{nama}.png'); print(nama,o.size)
if __name__=='__main__':
    for n in sys.argv[1:] or lukis.SEMUA: buat(n)
