# Lukisan vektor lencana (ruang 1000x1000). Setiap lapisan: (jenis, warna, svg). jenis: 'isi' = tenunan, 'satin' = benang timbul, 'garis' = satin halus
import math
def bintang(cx,cy,R,r,n,rot=-90):
    p=[]
    for i in range(2*n):
        a=math.radians(rot+i*180/n); q=R if i%2==0 else r; p.append(f'{cx+q*math.cos(a):.1f},{cy+q*math.sin(a):.1f}')
    return f'<polygon points="{" ".join(p)}"/>'
def lambang(cx=500,cy=292,s=0.215):
    """Lambang Pengakap Malaysia dalam gelung tali (dilukis ikut lambang pada lencana rasmi)."""
    g=lambda x:f'<g transform="translate({cx-421*s} {cy-520*s}) scale({s})">{x}</g>'
    kiri='<path d="M352 420C318 338 152 330 122 452C112 530 165 592 236 622C226 566 236 514 288 514C340 514 352 560 330 604L392 604L392 420Z"/>'
    kanan=f'<g transform="translate(842 0) scale(-1 1)">{kiri}</g>'
    tengah='<path d="M421 104C500 165 528 235 528 300C528 365 510 405 485 450L357 450C332 405 314 365 314 300C314 235 342 165 421 104Z"/>'
    ekor='<path d="M385 585C385 640 368 680 274 681C284 722 312 744 345 742C372 740 396 782 421 806C446 782 470 740 497 742C530 744 558 722 568 681C474 680 457 640 457 585Z"/>'
    tali='<circle cx="421" cy="500" r="470" fill="none" stroke="#fff" stroke-width="44"/>'
    simpul='<g fill="none" stroke="#fff" stroke-width="40" stroke-linecap="round"><path d="M250 958C330 930 380 1010 470 1010C540 1010 540 930 470 930C390 930 330 1020 250 1000"/><path d="M592 958C512 930 462 1010 372 1010C302 1010 302 930 372 930C452 930 512 1020 592 1000"/><path d="M300 1010L215 1070M542 1010L627 1070"/></g>'
    bulan='<path d="M238 645A203 203 0 1 0 606 645A181 181 0 1 1 238 645Z"/>'
    return [('garis','#F4C531',g(tali)),('garis','#F4C531',g(simpul)),('isi','#FFD91F',g(bulan)),('isi','#E3202B',g(kiri+kanan+tengah+ekor)),
      ('garis','#5E0B12',g('<path d="M421 200V340M385 660C383 700 372 720 352 738M457 660C459 700 470 720 490 738" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/>')),
      ('garis','#1FA64B',g('<rect x="316" y="580" width="210" height="62" rx="31"/>'+bintang(225,440,46,19,5)+bintang(617,440,46,19,5))),('garis','#FFDC22',g(bintang(421,455,124,70,14)+'<circle cx="421" cy="455" r="72"/>'))]

P=lambda d,w,x='':f'<path d="{d}" fill="none" stroke="#fff" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {x}/>'
F=lambda d:f'<path d="{d}"/>'
C=lambda x,y,r:f'<circle cx="{x}" cy="{y}" r="{r}"/>'
def G(x,k=.80,dy=0): return f'<g transform="translate(500 {588+dy}) scale({2.0833*k}) translate(-240 -290)">{x}</g>'   # lukisan rasmi 480 → 1000
BIRU,PUTIH,JINGGA,KUNING,MERAH,HITAM='#2249B4','#F5F5F2','#F59B1B','#FFD91F','#DE2433','#17181C'
WAJIB,MINAT,TAHU,KHIDMAT='#CF1D2E','#1FA3DE','#11864A','#F2CF17'
Grenang=lambda x:G(x,0.84,0)
def renang(): return dict(tepi=WAJIB,dasar=BIRU,ikon=[('isi',JINGGA,Grenang(P('M145 291L166 305L222 263L281 305',38)+F('M302 304C300 268 364 266 363 300C362 316 350 318 332 318C312 318 302 316 302 304Z')))],atas=[('garis',PUTIH,Grenang(P('M106 336C135 366 170 362 205 342S268 366 292 360S340 338 372 352',12)))])
Golahraga=lambda x:G(x,0.74,-12)
def olahraga(): return dict(tepi=TAHU,dasar=BIRU,ikon=[('isi',JINGGA,Golahraga('<path fill-rule="evenodd" d="M200 228L262 284L272 306L250 322L204 322L134 282ZM200 251L166 279L230 279Z"/><path fill-rule="evenodd" d="M130 290L228 372Q236 392 218 394L152 394Q134 384 130 366ZM152 328L152 371L198 371Z"/>'+P('M256 304L312 356L369 303',23)+C(300,287,23)))])
Gpermainan=lambda x:G(x,0.74,-14)
def permainan():
    pin='<g transform="translate(190 262) rotate(-24)"><path d="M0-98C-20-98-22-75-14-58C-8-45-10-35-18-15C-32 20-30 75-16 92C-8 98 8 98 16 92C30 75 32 20 18-15C10-35 8-45 14-58C22-75 20-98 0-98Z"/></g>'
    jala=''.join(f'<path d="M{-70+i*17}-60V60M-80 {-52+i*17}H80"/>' for i in range(9))
    raket='<g transform="translate(338 300) rotate(-34)" fill="none" stroke="#fff" stroke-width="5"><clipPath id="r"><ellipse rx="64" ry="48"/></clipPath><g clip-path="url(#r)">'+jala+'</g><ellipse rx="66" ry="50" stroke-width="8"/></g>'
    return dict(tepi=TAHU,dasar=BIRU,ikon=[('isi',PUTIH,Gpermainan(pin)),('isi',JINGGA,Gpermainan(C(142,304,54)))],atas=[('garis',MERAH,Gpermainan('<g transform="translate(190 262) rotate(-24)"><path d="M-13-54H13L11-42H-11Z"/></g>'+raket+P('M284 336C262 352 262 362 240 374L196 398',13))),
      ('garis',PUTIH,Gpermainan(C(144,306,8)+C(166,308,8)+C(154,330,8)+'<g transform="translate(322 226) rotate(14)"><path d="M-9 26L-28-26Q-19-36-10-28Q0-38 10-28Q19-36 28-26L9 26Z"/></g>')),('garis',JINGGA,Gpermainan('<g transform="translate(322 226) rotate(14)"><path d="M-12 24H12V34A12 12 0 0 1-12 34Z"/></g>'))])
Gpeta=lambda x:G(x,0.8,-4)
def peta(): return dict(tepi=TAHU,dasar=BIRU,atas=[('garis',JINGGA,Gpeta(P('M58 280C100 256 150 246 190 258C216 270 208 290 246 297C300 302 348 254 424 240',12))),
      ('garis',MERAH,Gpeta(P('M306 240L212 314M324 248L292 366',19)+P('M334 204L352 176',20)+P('M238 298L300 338',8)+'<circle cx="320" cy="222" r="25" fill="none" stroke="#fff" stroke-width="11"/>')),
      ('garis',PUTIH,Gpeta(P('M296 249L226 304M318 268L298 344',6)+P('M338 198L350 180',7)+F('M218 304L204 322L168 346L200 310ZM300 364L285 361L276 410Z')+P('M262 318L254 332',11)))])
def peladang(): return dict(tepi=MINAT,dasar=BIRU,latar=[('isi',JINGGA,G('<path d="M-60 388H540V700H-60Z"/>'))],ikon=[('isi',PUTIH,G(F('M221 232C264 248 266 288 246 308C220 292 212 258 221 232ZM162 306C200 314 222 344 224 378C190 374 166 348 162 306ZM308 338C304 374 268 388 232 388C240 356 270 336 308 338Z')+P('M227 396C224 362 240 344 247 306',10)))],atas=[('garis',BIRU,G(P('M229 252C240 266 244 280 244 292M178 322C196 334 208 348 214 362M290 348C274 354 256 364 246 376',4.5)))])
Gpenghibur=lambda x:G(x,0.76,-10)
def penghibur():
    paranada=P('M78 318C136 334 194 314 252 284S372 246 420 238',10)+P('M94 342C152 354 212 330 270 302S366 278 404 272',10)+P('M116 366C168 380 224 358 282 324S342 300 372 296',9)+P('M150 394C200 404 262 376 318 340',8)
    klef=P('M206 392C186 396 188 420 214 418C240 414 240 394 232 372L160 214C150 184 128 186 130 212C134 246 176 258 158 292C140 322 138 352 172 358C212 362 240 332 222 306C204 288 176 304 188 326',14)
    return dict(tepi=MINAT,dasar=BIRU,atas=[('garis',KUNING,Gpenghibur(paranada)),('satin',JINGGA,Gpenghibur(klef)),('garis',JINGGA,Gpenghibur(P('M320 188L306 258',8)+'<ellipse cx="297" cy="260" rx="15" ry="11" transform="rotate(-20 297 260)"/><path d="M318 176L364 184L358 220L312 212Z"/>'))])
Gsains=lambda x:G(x,0.72,-22)
def sains():
    o=''.join(f'<ellipse cx="243" cy="330" rx="104" ry="37" transform="rotate({a} 243 330)" fill="none" stroke="#fff" stroke-width="11"/>' for a in (22,67,112,157))
    return dict(tepi=TAHU,dasar=BIRU,atas=[('garis',PUTIH,Gsains(o+C(262,236,16))),('garis',MERAH,Gsains(C(331,310,17))),('garis',KUNING,Gsains(C(163,380,17)))])
Galam=lambda x:G(x,0.7,-30)
def alam():
    a='<path d="M-34-104H22Q34-104 41-93L60-61L76-70L58-20L4-32L21-41L-6-88L-34-104Z"/><path d="M-44-98L-14-82L-37-42L-76-64L-58-95Q-52-103-44-98Z"/>'
    return dict(tepi=TAHU,dasar=BIRU,ikon=[('isi',PUTIH,Galam('<g transform="translate(240 344) scale(1.02)">'+''.join(f'<g transform="rotate({r})">{a}</g>' for r in (0,120,240))+'</g>'))])
def pokok(x,y,s): return f'<g transform="translate({x} {y}) scale({s})">'+''.join(C(a,b,r) for a,b,r in [(0,-88,24),(-26,-66,24),(26,-64,24),(-40,-36,22),(0,-42,28),(40,-34,22),(-20,-14,18),(22,-12,18)])+P('M0 34V-30',10)+'</g>'
def pencinta(): return dict(tepi=TAHU,dasar=JINGGA,latar=[('isi','#2A3FB0',G(F('M-60 380L120 186C160 204 186 248 218 274C236 256 252 244 268 248C286 258 302 278 332 280C392 276 432 252 560 232V700H-60Z'))),('isi',PUTIH,G(F('M290 286C262 298 254 322 274 337C264 352 236 366 240 396C226 426 200 450 130 520L240 620L360 470C362 396 312 366 326 346C336 322 302 320 290 286Z')))],ikon=[('isi','#F9E03A',G(pokok(150,352,.74)+pokok(348,292,.70)))])
Gpengembara=lambda x:G(x,0.76,-6)
def pengembara():
    L='M237 268L150 224M237 268L324 224M237 296L146 340M237 296L328 340'
    p=lambda w,c='butt':f'<path d="{L}" fill="none" stroke="#fff" stroke-width="{w}" stroke-linecap="{c}"/>'
    return dict(tepi=TAHU,dasar=BIRU,ikon=[('isi',PUTIH,Gpengembara(p(50,'square')+'<rect x="219" y="238" width="38" height="180" rx="8"/>')),('isi',JINGGA,Gpengembara(p(36,'square')+'<rect x="230" y="244" width="22" height="168" rx="5"/>'))],atas=[('garis','#8A4A08',Gpengembara(P('M158 226L192 243M318 226L284 243M154 338L190 320M322 338L286 320',5)))])
Gpekerja=lambda x:G(x,0.72,-4)
def pekerja():
    tukul=P('M104 246L288 392',24)+F('M58 290L78 238L102 214L132 246L110 268L96 314Z')+P('M112 226C126 204 146 190 172 184',17)
    berus='<g transform="translate(262 312) rotate(47)"><path d="M-54-128H54V-52H-54Z"/><path d="M-54-44H54V-14Q54 0 34 2L20 10L16 120Q0 146-16 120L-20 10L-34 2Q-54 0-54-14Z"/></g>'
    grs='<g transform="translate(262 312) rotate(47)" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M-32-120V-68M-10-120V-68M12-120V-68M34-120V-68"/><circle cx="0" cy="108" r="6"/></g>'
    return dict(tepi=KHIDMAT,dasar=BIRU,ikon=[('isi',JINGGA,Gpekerja(tukul)),('isi',PUTIH,Gpekerja(berus))],atas=[('garis',BIRU,Gpekerja(grs))])
Grumah=lambda x:G(x,0.76,-30)
def rumah():
    r=F('M240 232L384 314V400H302V338A62 62 0 0 0 178 338V400H96V314Z')
    ibu=C(232,326,25)+F('M206 356C224 350 236 352 246 350C284 350 300 376 296 404C290 442 262 462 236 462C206 462 176 436 178 398C180 374 190 362 206 356Z')
    return dict(tepi=KHIDMAT,dasar=BIRU,ikon=[('isi',JINGGA,Grumah(r)),('isi',PUTIH,Grumah(ibu))],atas=[('garis',BIRU,Grumah('<rect x="116" y="334" width="30" height="30"/><rect x="334" y="334" width="30" height="30"/>'+C(242,376,14)+P('M214 380L238 400L268 380M240 398C236 420 240 432 262 432',12)))])
Gnyawa=lambda x:G(x,0.72,-34)
def nyawa():
    import math
    def lok(a,b,R=134,r=94):
        q=lambda t,k:(240+k*math.sin(math.radians(t)),370-k*math.cos(math.radians(t))); (x1,y1),(x2,y2),(x3,y3),(x4,y4)=q(a,R),q(b,R),q(b,r),q(a,r); big=int(abs(b-a)>180)
        return F(f'M{x1:.1f} {y1:.1f}A{R} {R} 0 {big} 1 {x2:.1f} {y2:.1f}L{x3:.1f} {y3:.1f}A{r} {r} 0 {big} 0 {x4:.1f} {y4:.1f}Z')
    rompi=F('M196 296L218 290L240 320L262 290L284 296L280 336L298 356V430H182V356L200 336Z')
    return dict(tepi=KHIDMAT,dasar=BIRU,ikon=[('isi',MERAH,Gnyawa(lok(-75,75))),('isi',PUTIH,Gnyawa(lok(-16,16)+lok(-112,-76)+lok(76,112))),('isi',MERAH,Gnyawa(rompi))],atas=[('garis',KUNING,Gnyawa('<rect x="184" y="360" width="112" height="14"/><rect x="184" y="388" width="112" height="14"/>')),('garis','#6E0C16',Gnyawa(P('M240 322V426',5)))])
Gcemas=lambda x:G(x,0.76,-22)
def cemas(): return dict(tepi=KHIDMAT,dasar=BIRU,ikon=[('isi',MERAH,Gcemas(F('M304 250A104 104 0 1 0 304 426A88 88 0 1 1 304 250Z')))])
def keris(nama,logam,gelap,tepi):
    K=lambda x:f'<g transform="translate(500 70) scale(1.79)">{x}</g>'
    hias=lambda t:f'<g transform="scale({t} 1)">'+P('M98 176C100 206 122 210 128 196M98 188C108 224 138 222 142 206M104 226C124 220 136 236 124 246C114 252 106 244 110 238M142 262C138 246 108 246 100 270M128 282C122 262 104 266 100 292',7)+'</g>'
    hulu=F('M-13 140C-22 122-14 104-17 88C-20 66-4 52 28 56C36 66 30 80 14 83C6 86 13 102 11 118L9 140Z')
    sampir=F('M-70 130C-58 128-22 145 0 145C26 145 50 134 62 118C62 150 52 174 30 182L-46 182C-64 170-72 150-70 130Z')
    pita=F('M-86 296C-40 334 40 334 86 296L78 346C40 380-40 380-78 346Z')+F('M-92 260C-98 288-92 306-80 316L-46 326L-42 304C-62 304-80 288-92 260Z')+F('M92 260C98 288 92 306 80 316L46 326L42 304C62 304 80 288 92 260Z')
    mata='<rect x="-14" y="296" width="28" height="100"/>'; hujung=F('M-14 402L0 390L14 402V424L0 440L-14 424Z')
    teks=f'<defs><path id="t" d="M-90 340C-40 380 40 380 90 340"/></defs><text font-family="Liberation Sans,Arial" font-weight="700" font-size="{33 if len(nama)>5 else 35}" letter-spacing="1" text-anchor="middle"><textPath href="#t" startOffset="50%">{nama}</textPath></text>'
    lam=[l for l in lambang(500,470,.285)][2:]
    return dict(bentuk=[(500,4),(860,500),(500,996),(140,500)],bulat=26,tebal=44,tepi=tepi,dasar='#2238A0',ikon=[('isi',logam,K(mata+hulu+hias(1)+hias(-1))),('isi',KUNING,K(sampir+hujung)),('isi',logam,K(pita))],
      atas=[('garis',HITAM,K(teks)),('garis',gelap,K(P('M-15 100H11M-14 118H10',3))),('garis',logam,K('<circle cx="0" cy="226" r="82" fill="none" stroke="#fff" stroke-width="8"/>'))],lambang=lam)
SEMUA={'renang':renang,'olahraga':olahraga,'permainan':permainan,'peta':peta,'peladang-kecil':peladang,'penghibur':penghibur,'sains':sains,'alam-sekitar':alam,'pencinta-alam':pencinta,'pengembara':pengembara,'pekerja-am':pekerja,'pengurus-rumah':rumah,'penyelamat-nyawa':nyawa,'pertolongan-cemas':cemas,
 'gangsa':lambda:keris('GANGSA','#C27A3A','#4A2A10','#A9642B'),'perak':lambda:keris('PERAK','#C9CED6','#43484F','#A7AEB8'),'emas':lambda:keris('EMAS','#F2AE2C','#6B4300','#E39A12')}
