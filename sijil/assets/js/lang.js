/* Bahasa: English (utama), Bahasa Melayu, dan Arab untuk web ibu bapa & QR (lang-ar.js). Enjin sama dengan web Hari Sukan.
   Teks dalam kod KEKAL ditulis dalam BM; fail ini menterjemah di skrin. TEKS BAHARU: tambah dalam KAMUS ('BM': 'English').
   Ayat yang ada nombor/nama: CORAK. $1 = salin terus, {1} = terjemah juga, {s1} = "s" jika bukan 1.
   Teks yang ditaip orang tidak diterjemah: letak data-asal. */
(function (root) {
  'use strict';
  var KAMUS = {
    'Pengurusan Sijil': 'Certificate Management', 'Kelulusan Sijil': 'Certificate Approval', 'Pengakap Sekolah Tinta': 'Sekolah Tinta Scouts', 'Untuk pentadbir sijil pengakap sahaja.': 'For scout certificate administrators only.', 'Menu utama': 'Main menu',
    'Pilih lencana, masukkan nama, kad pengenalan dan no. sijil, kemudian hantar untuk kelulusan.': 'Choose a badge, enter names, IC and certificate numbers, then send for approval.', 'Senarai sijil': 'Certificates', 'Semua sijil dan status kelulusannya.': 'Every certificate and its approval status.',
    'Template sijil': 'Certificate templates', 'Sijil diluluskan oleh Pemimpin Unit dahulu, kemudian Guru Besar.': 'The Unit Leader approves first, then the Headteacher.', 'Tukar kod admin dan God Master.': 'Change the admin code and God Master.',
    'Muat naik sijil': 'Upload certificate', 'Untuk sijil yang dikeluarkan pihak Pengakap. Terus masuk ke rekod murid tanpa kelulusan.': 'For certificates issued by the Scouts Association. Added to the student record without approval.', 'Tarikh sijil': 'Certificate date', 'No. sijil (jika ada)': 'Certificate no. (if any)',
    'Pilih gambar atau PDF sijil': 'Choose a photo or PDF of the certificate', 'Tangkap layar pun boleh. Boleh juga tampal dengan Ctrl+V.': 'A screenshot is fine. You can also paste with Ctrl+V.', 'Membaca fail…': 'Reading file…', 'Simpan ke rekod murid': 'Save to student record', 'Sijil disimpan dan terus masuk ke rekod murid.': 'Certificate saved to the student record.',
    'Dikeluarkan pihak Pengakap, disimpan dalam rekod Sekolah Tinta': 'Issued by the Scouts Association, kept in Sekolah Tinta records', 'Pilih lencana.': 'Choose a badge.',
    'Lencana dan tarikh': 'Badge and date', 'Kod sistem perlu dikemas kini.': 'The system code needs an update.', 'Buka Google Sheet, tekan menu Sijil Pengakap › Kemas kini kod, kemudian muat semula halaman ini.': 'Open the Google Sheet, press menu Sijil Pengakap › Kemas kini kod, then refresh this page.', 'Masukkan murid': 'Add students', 'Semak dan hantar': 'Check and send',
    'Sijil Pengakap': 'Scout Certificates', 'Sekolah Tinta': 'Sekolah Tinta', 'Laman Pengakap Sekolah Tinta': 'Sekolah Tinta Scouts website', 'Unit Kokurikulum Sekolah Tinta': 'Co-curricular Unit, Sekolah Tinta',
    'Mod contoh, murid rekaan.': 'Sample mode, made-up students.', 'Kod admin & God Master:': 'Admin code & God Master:', 'Password pelulus:': 'Approver password:', 'Set semula': 'Reset',
    'Tutup': 'Close', 'Batal': 'Cancel', 'Semua': 'All', 'Nama': 'Name', 'Kelas': 'Class', 'Tarikh': 'Date', 'Lencana': 'Badge', 'Status': 'Status', 'No. sijil': 'Certificate no.', 'Masuk': 'Log in', 'Log keluar': 'Log out',
    'Memuatkan…': 'Loading…', 'Sebentar…': 'One moment…', 'Menyimpan…': 'Saving…', 'Muat semula': 'Refresh', 'Password': 'Password', 'Lihat': 'View', 'Padam': 'Clear', 'Buang': 'Remove', 'Tukar': 'Change',
    // Ibu bapa
    'Lencana yang boleh diperoleh': 'Badges your child can earn', 'Lihat semua lencana': 'See all badges',
    'Cari sijil lencana anak anda': 'Find your child’s badge certificates', 'Taip nama anak. Sijil keluar di sini sebaik sahaja diluluskan sekolah.': 'Type your child’s name. Certificates appear here as soon as the school approves them.',
    'Nama anak': 'Child’s name', 'cth. Aisyah binti Ahmad': 'e.g. Aisyah binti Ahmad', 'Cari': 'Search', 'Mencari…': 'Searching…', 'Muat turun PDF': 'Download PDF', 'Menyediakan PDF…': 'Preparing PDF…', 'Lihat sijil': 'View certificate',
    'PDF sedang disediakan': 'PDF is being prepared', 'Tiada sijil siap untuk nama ini.': 'No certificates ready for this name.', 'Semak ejaan nama. Sijil yang masih menunggu kelulusan belum dipaparkan.': 'Check the spelling. Certificates still awaiting approval are not shown yet.',
    // QR
    'Menyemak sijil…': 'Checking certificate…', 'Sijil sah': 'Genuine certificate', 'Sijil tidak sah': 'Not a valid certificate', 'Tiada rekod sijil ini dalam sistem Sekolah Tinta.': 'Sekolah Tinta has no record of this certificate.',
    'Sijil dibatalkan': 'Certificate cancelled', 'Sijil ini sudah dibatalkan oleh sekolah dan tidak lagi sah.': 'The school has cancelled this certificate and it is no longer valid.', 'Sijil belum diluluskan': 'Certificate not approved yet',
    'Sijil ini masih menunggu kelulusan sekolah.': 'This certificate is still awaiting school approval.', 'Tidak dapat disemak': 'Could not check', 'Disahkan oleh Sekolah Tinta': 'Verified by Sekolah Tinta', 'Unit': 'Unit', 'Diluluskan oleh': 'Approved by', 'Cari sijil lain': 'Find another certificate',
    // Sir: dari Google Sheet
    'Dari Google Sheet': 'From Google Sheet', 'Hantar untuk kelulusan': 'Send for approval', 'Senarai terus daripada Google Sheet nombor sijil. Status di sini dan di Sheet sentiasa sama.': 'Straight from the certificate number Google Sheet. The status is the same here and in the Sheet.',
    'Sedia dihantar': 'Ready to send', 'Perlu dilengkapkan': 'Incomplete', 'Sudah dikeluarkan': 'Already issued', 'Buka Google Sheet': 'Open Google Sheet', 'Membaca Google Sheet…': 'Reading the Google Sheet…', 'Pilih semua yang sedia': 'Select all that are ready', 'Tiada murid dalam senarai ini.': 'No students in this list.', 'Pilih murid untuk dihantar': 'Select students to send', 'Pilih': 'Select',
    'Google Sheet ini boleh dibuka sesiapa yang ada pautan. Tukar kepada Restricted sebelum mengisi kad pengenalan di dalamnya.': 'Anyone with the link can open this Google Sheet. Change it to Restricted before entering IC numbers in it.', 'Tiada sijil yang sedia dihantar.': 'No certificates are ready to send.',
    'Lencana ini tiada dalam sistem.': 'This badge is not in the system.', 'Isi lajur LENCANA.': 'Fill in the LENCANA column.', 'Nama tiada dalam master list.': 'Name is not in the master list.', 'Isi tarikh lulus.': 'Enter the date passed.', 'Sheet nombor sijil belum disambung.': 'The certificate number Sheet is not connected.', 'Pilih sekurang-kurangnya seorang murid.': 'Select at least one student.',
    // Sir
    'Urus sijil': 'Manage certificates', 'Kod admin': 'Admin code', 'Jana sijil': 'Create', 'Senarai': 'Certificates', 'Template': 'Templates', 'Pelulus': 'Approvers',
    'Pilih lencana': 'Choose badge', 'Tarikh pada sijil': 'Date on certificate', 'Tampal dari Excel': 'Paste from Excel', 'Seorang': 'One student', 'Taip atau pilih nama murid': 'Type or choose a student', 'Tambah': 'Add',
    'Salin terus dari Excel atau Google Sheet: nama, kad pengenalan, no. sijil dan tarikh lulus dikenal pasti sendiri.': 'Copy straight from Excel or Google Sheets: name, IC, certificate no. and date are recognised automatically.', 'Kad pengenalan': 'IC number', 'Isi no. kad pengenalan.': 'Enter the IC number.', 'Kad pengenalan mesti 12 digit (atau no. pasport).': 'IC must be 12 digits (or a passport number).', 'No. kad pengenalan tidak sepadan dengan sijil ini.': 'That IC number does not match this certificate.', 'Buka sijil': 'Open certificate', 'Sijil mengandungi no. kad pengenalan murid. Isi no. itu untuk membuka dan memuat turunnya.': 'The certificate shows the student’s IC number. Enter it to open and download the certificate.', 'No. kad pengenalan atau pasport murid': 'Student’s IC or passport number', 'Nama kepandaian': 'Proficiency badge', 'cth. KOLEKSI HOBI': 'e.g. KOLEKSI HOBI', 'Isi nama kepandaian.': 'Enter the proficiency badge name.', 'Semak nama': 'Check names', 'Menyemak…': 'Checking…', 'belum ada template': 'no template yet',
    'Lencana ini belum ada template.': 'This badge has no template yet.', 'Sediakan template': 'Set up template', 'Pilih murid…': 'Choose student…', 'Tiada dalam master list': 'Not in the master list', 'Betulkan nama': 'Correct the name', 'Teruskan juga': 'Issue anyway',
    'Nama ini tidak pasti. Pilih murid yang betul.': 'Not sure about this name. Choose the right student.', 'Nama terlalu panjang untuk kotak nama pada template.': 'Name is too long for the name box on the template.', 'Isi no. sijil.': 'Enter the certificate no.',
    'Murid ini sudah ada sijil lencana ini.': 'This student already has this badge certificate.', 'Pilih nama daripada master list.': 'Choose a name from the master list.', 'No. sijil hanya huruf, nombor dan / - . ( ).': 'Certificate no.: letters, numbers and / - . ( ) only.', 'No. sijil berulang dalam senarai ini.': 'Certificate no. repeated in this list.',
    'Pratonton': 'Preview', 'Kosongkan senarai': 'Clear list', 'Menghantar…': 'Sending…', 'Tampal senarai dahulu.': 'Paste a list first.', 'Baris bertanda merah perlu dibetulkan dahulu.': 'Fix the rows marked in red first.', 'Pilih tarikh sijil.': 'Choose the certificate date.',
    'Menunggu Pemimpin Unit': 'Awaiting Unit Leader', 'Menunggu Guru Besar': 'Awaiting Headteacher', 'Siap': 'Ready', 'Ditolak': 'Rejected', 'Dibatalkan': 'Cancelled', 'Cari nama atau no. sijil': 'Search name or certificate no.', 'Semua lencana': 'All badges', 'Tiada sijil dalam senarai ini.': 'No certificates in this list.',
    'Betulkan': 'Correct', 'Batalkan': 'Cancel it', 'Salin pautan': 'Copy link', 'Salin': 'Copy', 'Disalin': 'Copied', 'Buka folder Google Drive': 'Open Google Drive folder', 'Betulkan dan hantar semula': 'Correct and send again', 'Hantar semula': 'Send again', 'Batalkan sijil ini?': 'Cancel this certificate?',
    'Kod QR akan menunjukkan sijil ini dibatalkan. Tindakan ini tidak boleh diundur.': 'The QR code will show this certificate as cancelled. This cannot be undone.', 'Sebab (pilihan)': 'Reason (optional)', 'Password God Master': 'God Master password', 'Ya, batalkan': 'Yes, cancel it',
    'Template setiap lencana': 'Template for each badge', 'Sediakan sekali sahaja. Selepas itu sijil dijana dengan data murid sahaja.': 'Set up once. After that you only need the student details.', 'Ada template': 'Template ready', 'Belum ada': 'Not set up', 'Sunting': 'Edit', 'Muat naik': 'Upload', 'Semua template': 'All templates',
    'Muat naik template': 'Upload template', 'Tukar template': 'Replace template', 'PDF, JPG atau PNG. Template kosong, tanpa nama murid.': 'PDF, JPG or PNG. A blank template with no student name.', 'Membaca template…': 'Reading template…', 'Seret kotak ke tempatnya. Tarik penjuru untuk ubah saiz.': 'Drag each box into place. Pull a corner to resize.',
    'Kotak': 'Boxes', 'Saiz tulisan': 'Text size', 'Warna': 'Colour', 'Jajaran': 'Alignment', 'Kiri': 'Left', 'Tengah': 'Centre', 'Kanan': 'Right', 'Tulisan': 'Typeface', 'Serif': 'Serif', 'Sans': 'Sans', 'Tebal': 'Bold', 'Nama HURUF BESAR': 'Names in CAPITALS', 'Bahasa tarikh': 'Date language', 'Cuba dengan nama': 'Try with',
    'Nama biasa': 'Typical name', 'Nama panjang': 'Long name', 'Simpan template': 'Save template', 'Template disimpan.': 'Template saved.', 'Gambar ini kecil dan mungkin kabur apabila dicetak.': 'This image is small and may print blurry.', 'Perubahan belum disimpan. Tinggalkan?': 'Changes are not saved. Leave?',
    'Sijil yang sudah dijana tidak berubah.': 'Certificates already created do not change.', 'Nama murid': 'Student name', 'Tandatangan Pemimpin Unit': 'Unit Leader signature', 'Tandatangan Guru Besar': 'Headteacher signature', 'Kod QR': 'QR code', 'Nama Pemimpin Unit': 'Unit Leader name', 'Nama Guru Besar': 'Headteacher name', 'pilihan': 'optional',
    'Kod QR terlalu kecil untuk diimbas selepas dicetak.': 'The QR code is too small to scan once printed.',
    'Pemimpin Unit': 'Unit Leader', 'Guru Besar': 'Headteacher', 'Belum aktif': 'Not set up', 'Menunggu pelulus guna kod': 'Waiting for the approver to use the code', 'Belum isi nama dan tandatangan': 'Name and signature not entered yet', 'Sedia meluluskan': 'Ready to approve', 'Jana kod sekali guna': 'Create one-time code',
    'Pelulus akan mula semula: password, nama dan tandatangan lama dipadam. Sijil yang sudah diluluskan tidak berubah.': 'The approver starts over: old password, name and signature are erased. Approved certificates do not change.', 'Jana kod': 'Create code', 'Kod sekali guna, sah 7 hari. Salin sekarang; ia tidak dipapar lagi.': 'One-time code, valid for 7 days. Copy it now; it will not be shown again.',
    'Jana & hantar kod ke emel': 'Create & email code', 'Hantar semula kod ini': 'Send this code again', 'Jana kod tanpa emel': 'Create code without email', 'Hantar kod': 'Send code', 'Kod sekali guna, sah 7 hari. Ia tidak dipapar lagi selepas ini.': 'One-time code, valid for 7 days. It will not be shown again.', 'Kod dihantar ke emel ini. Pelulus juga dimaklumkan di sini apabila ada sijil menunggu.': 'The code goes to this address. The approver is also notified here when certificates are waiting.',
    'Tukar kod admin': 'Change admin code', 'Tukar God Master': 'Change God Master', 'Untuk masuk ke halaman Urus sijil.': 'Used to log in to this page.', 'Untuk batal sijil siap, jana kod pelulus dan tukar password di sini.': 'Used to cancel finished certificates, create approver codes and change passwords here.', 'God Master sekarang': 'Current God Master', 'God Master baharu': 'New God Master', 'Kod admin baharu': 'New admin code', 'Taip sekali lagi': 'Type it again',
    'Minimum 8 aksara. Jika terlupa God Master, tetapkan semula dalam Google Sheet: menu Sijil Pengakap › Tetapkan God Master.': 'At least 8 characters. If you forget the God Master, reset it in the Google Sheet: menu Sijil Pengakap › Tetapkan God Master.', 'Lupa kod admin': 'Forgot admin code', 'Tetapkan kod admin baharu dengan God Master.': 'Set a new admin code using the God Master.',
    'Dalam Google Sheet, tekan menu Sijil Pengakap › Kemas kini kod dahulu, kemudian cuba lagi.': 'In the Google Sheet, press menu Sijil Pengakap › Kemas kini kod first, then try again.', 'Kod admin sudah ditukar.': 'Admin code changed.', 'God Master sudah ditukar.': 'God Master changed.', 'Mesti sekurang-kurangnya 8 aksara.': 'Must have at least 8 characters.', 'Sama dengan yang sedia ada. Pilih yang lain.': 'Same as the current one. Choose another.', 'Kod admin dan God Master mesti berlainan.': 'The admin code and God Master must differ.', 'Emel pelulus': 'Approver’s email', 'Halaman kelulusan': 'Approval page', 'Pelulus dimaklumkan melalui emel ini apabila ada sijil menunggu.': 'This address is notified when certificates are waiting.',
    // Pelulus
    'Kelulusan sijil': 'Certificate approval', 'Anda ialah': 'You are', 'Kali pertama atau lupa password': 'First time or forgot password', 'Sudah ada password': 'I already have a password', 'Tukar jawatan': 'Change role', 'Kod Khas daripada Sir Akmal': 'Code from Sir Akmal', 'Password baharu (minimum 8 aksara)': 'New password (at least 8 characters)',
    'Ulang password baharu': 'Repeat new password', 'Simpan password & masuk': 'Save password & log in', 'Dua password itu tidak sama.': 'The two passwords do not match.', 'Nama dan tandatangan anda': 'Your name and signature', 'Isi sekali sahaja. Dicetak pada setiap sijil yang anda luluskan.': 'Enter once. Printed on every certificate you approve.', 'Nama penuh': 'Full name',
    'Tandatangan dalam kotak ini': 'Sign in this box', 'Semak & simpan': 'Check & save', 'Betulkah nama dan tandatangan ini?': 'Are this name and signature right?', 'Beginilah ia dicetak pada sijil.': 'This is how it prints on the certificate.', 'Ya, simpan': 'Yes, save', 'Ubah semula': 'Change', 'Isi nama penuh anda dahulu.': 'Enter your full name first.', 'Kotak tandatangan masih kosong.': 'The signature box is still empty.',
    'Tiada sijil menunggu': 'Nothing waiting for you', 'Tukar nama atau tandatangan': 'Change name or signature', 'Pilih semua': 'Select all', 'Pilih sijil ini': 'Select this one', 'Buang pilihan': 'Clear selection', 'Tolak': 'Reject', 'Sebab ditolak': 'Reason for rejecting', 'cth. ejaan nama salah': 'e.g. name misspelt', 'Sebelum': 'Previous', 'Seterusnya': 'Next',
    'Sesi tamat. Masuk semula.': 'Session ended. Log in again.', 'Nama dan tandatangan disimpan.': 'Name and signature saved.', 'Sijil baharu keluar di sini selepas Sir Akmal menghantarnya.': 'New certificates appear here once Sir Akmal sends them.', 'Sijil baharu keluar di sini selepas Pemimpin Unit meluluskannya.': 'New certificates appear here once the Unit Leader approves them.',
    // Mesej pelayan
    'Kod admin tidak sah.': 'Wrong admin code.', 'Password God Master salah.': 'Wrong God Master password.', 'Password salah.': 'Wrong password.', 'Password belum ditetapkan. Guna kod sekali guna daripada Sir Akmal.': 'No password set yet. Use the one-time code from Sir Akmal.', 'Taip sekurang-kurangnya 3 huruf.': 'Type at least 3 letters.',
    'Kod sekali guna salah, sudah digunakan atau tamat tempoh. Minta kod baharu daripada Sir Akmal.': 'The code is wrong, used or expired. Ask Sir Akmal for a new one.', 'Terlalu banyak cubaan. Cuba lagi selepas 10 minit.': 'Too many tries. Try again in 10 minutes.', 'Sistem sibuk. Cuba lagi.': 'The system is busy. Try again.', 'Tiada sambungan internet. Semak dan cuba lagi.': 'No internet connection. Check and try again.',
    'PDF sijil sedang disediakan. Cuba lagi sebentar.': 'The certificate PDF is being prepared. Try again shortly.', 'Alamat emel tidak sah.': 'Invalid email address.', 'Sijil dihantar semula kepada Pemimpin Unit.': 'Certificate sent back to the Unit Leader.', 'Fail ini tidak dapat dibaca. Guna PDF, JPG atau PNG.': 'This file cannot be read. Use PDF, JPG or PNG.',
    'Password mesti sekurang-kurangnya 8 aksara dan berlainan daripada kod.': 'The password must have at least 8 characters and differ from the code.', 'Sebahagian PDF belum disimpan. Muat semula halaman untuk sambung.': 'Some PDFs are not saved yet. Refresh the page to continue.', 'Pautan master list murid belum ditetapkan. Dalam Sheet: menu Sijil Pengakap › Tetapkan master list.': 'The student master list is not linked yet. In the Sheet: menu Sijil Pengakap › Tetapkan master list.'
  };
  var CORAK = [
    [/^((?:\d+|Tiada) sijil .+?\.) (\d+) baris perlu dilengkapkan\.$/, '{1} $2 row{s2} incomplete.'], [/^((?:\d+|Tiada) sijil .+?\.) (\d+) baris sudah berubah dalam Sheet, semak semula\.$/, '{1} $2 row{s2} changed in the Sheet; check again.'],
    [/^(\d+) sijil$/, '$1 certificate{s1}'], [/^(\d+) murid$/, '$1 student{s1}'], [/^Hantar (\d+) sijil untuk kelulusan$/, 'Send $1 certificate{s1} for approval'], [/^(\d+) sijil dihantar kepada Pemimpin Unit\.$/, '$1 certificate{s1} sent to the Unit Leader.'],
    [/^(\d+) sijil menunggu kelulusan anda$/, '$1 certificate{s1} waiting for you'], [/^Lulus (\d+) sijil$/, 'Approve $1 certificate{s1}'], [/^Tolak (\d+) sijil$/, 'Reject $1 certificate{s1}'], [/^(\d+) dipilih$/, '$1 selected'], [/^(\d+) daripada (\d+)$/, '$1 of $2'],
    [/^(\d+) sijil diluluskan dan terus masuk ke rekod murid\.$/, '$1 certificate{s1} approved and added to the student record.'], [/^(\d+) sijil diluluskan\. Kini menunggu Guru Besar\.$/, '$1 certificate{s1} approved. Now awaiting the Headteacher.'], [/^(\d+) sijil ditolak\. Sir Akmal akan membetulkannya\.$/, '$1 certificate{s1} rejected. Sir Akmal will correct them.'],
    [/^Menyimpan PDF sijil (\d+)\/(\d+)\. Jangan tutup halaman ini\.$/, 'Saving certificate PDF $1/$2. Keep this page open.'], [/^(\d+) PDF sijil disimpan\.$/, '$1 certificate PDF{s1} saved.'], [/^No\. sijil ini sudah digunakan untuk (.+)\.$/, 'This certificate no. is already used for $1.'],
    [/^Sijil (.+) dibatalkan\.$/, 'Certificate $1 cancelled.'], [/^Kod dihantar ke (.+)\.$/, 'Code sent to $1.'], [/^(\d+) murid lagi\. Taip nama lebih penuh\.$/, '$1 more student{s1}. Type a fuller name.'], [/^Menunggu Guru Besar: (\d+)$/, 'Awaiting Headteacher: $1'], [/^Menunggu Pemimpin Unit: (\d+)$/, 'Awaiting Unit Leader: $1'], [/^Siap: (\d+)$/, 'Ready: $1'], [/^Ditolak: (\d+)$/, 'Rejected: $1'],
    [/^Tidak muat dalam kotak: (.+)$/, function (m, en) { return 'Does not fit its box: ' + m[1].split(', ').map(en).join(', '); }], [/^Pilih (.+)$/, 'Select $1'], [/^Sijil (.+)$/, 'Certificate: $1']
  ];
  var LANGKAU = 'script,style,code,textarea,[data-asal],[data-bahasa]';
  var HARI = { Ahad: 'Sunday', Isnin: 'Monday', Selasa: 'Tuesday', Rabu: 'Wednesday', Khamis: 'Thursday', Jumaat: 'Friday', Sabtu: 'Saturday', Aha: 'Sun', Isn: 'Mon', Sel: 'Tue', Rab: 'Wed', Kha: 'Thu', Jum: 'Fri', Sab: 'Sat' };
  var BULAN = { Januari: 'January', Februari: 'February', Mac: 'March', Mei: 'May', Jun: 'June', Julai: 'July', Ogos: 'August', Oktober: 'October', Disember: 'December', Ogo: 'Aug', Okt: 'Oct', Dis: 'Dec' };
  var RE_HARI = new RegExp('(^|[^A-Za-z])(' + Object.keys(HARI).join('|') + '), (?=\\d)', 'g');
  var RE_BULAN = new RegExp('(\\d) (' + Object.keys(BULAN).join('|') + ')(?![A-Za-z])', 'g');

  var BESAR = {}, ingat = {}, bilIngat = 0;
  Object.keys(KAMUS).forEach(function (k) { var b = k.toUpperCase(); if (!BESAR[b]) BESAR[b] = KAMUS[k].toUpperCase(); });
  function ada(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  function kira(s) {
    if (ada(KAMUS, s)) return KAMUS[s];
    if (s === s.toUpperCase() && ada(BESAR, s)) return BESAR[s];
    for (var i = 0; i < CORAK.length; i++) {
      var m = CORAK[i][0].exec(s), g = CORAK[i][1];
      if (!m) continue;
      if (typeof g === 'function') return g(m, en);
      return g.replace(/\$(\d)|\{(s?)(\d)\}/g, function (x, salin, s1, n) {
        if (salin) return m[salin] || '';
        return s1 ? (m[n] === '1' ? '' : 's') : en(m[n] || '');
      });
    }
    if (s.indexOf(' · ') > 0) return s.split(' · ').map(en).join(' · ');
    return s.replace(/(\d{1,2}[:.]\d{2}) (pagi|tengah hari|petang|malam)/g, function (x, j, w) { return j + (w === 'pagi' ? ' am' : ' pm'); })
      .replace(RE_HARI, function (x, a, h) { return a + HARI[h] + ', '; })
      .replace(RE_BULAN, function (x, a, b) { return a + ' ' + BULAN[b]; });
  }
  // Terjemah satu teks BM → English (ruang di tepi dikekalkan; tiada padanan = teks asal)
  function en(s) {
    s = String(s == null ? '' : s);
    if (!/[A-Za-z]/.test(s)) return s;
    if (ada(ingat, s)) return ingat[s];
    var t = s.trim(), i = s.indexOf(t), tepi = /^· /.test(t) ? '· ' : '', isi = t.slice(tepi.length);
    var ekor = / ·$/.test(isi) ? ' ·' : ''; if (ekor) isi = isi.slice(0, -2);
    var h = s.slice(0, i) + tepi + kira(isi) + ekor + s.slice(i + t.length);
    if (++bilIngat > 4000) { ingat = {}; bilIngat = 0; }
    return (ingat[s] = h);
  }

  // ---------- Arab (lang-ar.js); teks yang tiada dalam kamus Arab keluar dalam English ----------
  var A = root.PengakapArab, arBesar = {}, arIngat = {}, arCorak, arHari, arBulan;
  if (A) {
    Object.keys(A.KAMUS).forEach(function (k) { var b = k.toUpperCase(); if (!arBesar[b]) arBesar[b] = A.KAMUS[k]; });
    arCorak = A.CORAK.map(function (c) { return [new RegExp('^' + c[0] + '$'), c[1]]; });
    arHari = new RegExp('(^|[^A-Za-z])(' + Object.keys(A.HARI).join('|') + '), (?=\\d)', 'g');
    arBulan = new RegExp('(\\d) (' + Object.keys(A.BULAN).join('|') + ')(?![A-Za-z])', 'g');
  }
  function kiraAr(s) {
    if (ada(A.KAMUS, s)) return A.KAMUS[s];
    if (s === s.toUpperCase() && ada(arBesar, s)) return arBesar[s];
    for (var i = 0; i < arCorak.length; i++) {
      var m = arCorak[i][0].exec(s), g = arCorak[i][1];
      if (!m) continue;
      if (typeof g === 'function') return g(m, ar);
      return g.replace(/\$(\d)|\{(\d)\}/g, function (x, salin, n) { return salin ? m[salin] || '' : ar(m[n] || ''); });
    }
    if (/^\d+ [A-Z]+$/.test(s)) return '\u2066' + s + '\u2069';   // nama kelas ("2 MAKER") kekal kiri ke kanan
    if (s.indexOf(' · ') > 0) return s.split(' · ').map(ar).join(' \u200F·\u200F ');   // tanda RLM: susunan kekal walaupun ada teks Latin
    var h = s.replace(/(\d{1,2}[:.]\d{2}) (pagi|tengah hari|petang|malam)/g, function (x, j, w) { return j + (w === 'pagi' ? ' ص' : ' م'); })
      .replace(arHari, function (x, a, h) { return a + A.HARI[h] + '، '; })
      .replace(arBulan, function (x, a, b) { return a + ' ' + A.BULAN[b]; });
    return h === s ? en(s) : h;
  }
  function ar(s) {
    s = String(s == null ? '' : s);
    if (!A || !/[A-Za-z]/.test(s)) return A ? s : en(s);
    if (ada(arIngat, s)) return arIngat[s];
    var t = s.trim(), i = s.indexOf(t), tepi = /^· /.test(t) ? '· ' : '', isi = t.slice(tepi.length);
    var ekor = / ·$/.test(isi) ? ' ·' : ''; if (ekor) isi = isi.slice(0, -2);
    var h = s.slice(0, i) + tepi + kiraAr(isi) + ekor + s.slice(i + t.length);
    if (++bilIngat > 4000) { ingat = {}; arIngat = {}; bilIngat = 0; }
    return (arIngat[s] = h);
  }

  if (!root.document) { root.Bahasa = { en: en, ar: ar, KAMUS: KAMUS }; return; }   // ujian

  // ---------- Pilihan bahasa ----------
  var KUNCI = 'pengakap_bahasa', doc = root.document, pilihan = null, bolehSimpan = true;
  try { pilihan = localStorage.getItem(KUNCI); } catch (e) { bolehSimpan = false; }
  // Bahasa yang dipapar: Arab hanya di halaman yang ada kamus Arab, dan bukan di paparan TV
  function kiraBahasa() {
    if (pilihan === 'bm') return 'bm';
    return pilihan === 'ar' && A ? 'ar' : 'en';
  }
  var bahasa = kiraBahasa();
  function t(s) { return bahasa === 'en' ? en(s) : bahasa === 'ar' ? ar(s) : s; }
  // Teks berbilang baris (cth. mesej WhatsApp)
  function teks(s) { return String(s).split('\n').map(t).join('\n'); }
  function setHtml() {
    var h = doc.documentElement;
    h.lang = { en: 'en', bm: 'ms', ar: 'ar' }[bahasa];
    h.dir = bahasa === 'ar' ? 'rtl' : 'ltr';
  }

  // ---------- Terjemah halaman ----------
  var ATRIBUT = ['placeholder', 'aria-label', 'title', 'alt', 'aria-roledescription'];
  var asalTeks = new WeakMap(), asalAtr = new WeakMap();
  function langkau(el) { return !el || (el.closest && el.closest(LANGKAU)); }
  function nodTeks(n) {
    var r = asalTeks.get(n), lama = r && n.data === r.hasil;
    if (lama && r.b === bahasa) return;
    var asal = lama ? r.asal : n.data;
    if (!lama && (bahasa === 'bm' || !/[A-Za-z]/.test(asal) || langkau(n.parentNode))) return;
    var h = t(asal);
    if (h === asal) asalTeks.delete(n); else asalTeks.set(n, { asal: asal, hasil: h, b: bahasa });
    if (h !== n.data) n.data = h;
  }
  function atribut(el) {
    for (var i = 0; i < ATRIBUT.length; i++) {
      var a = ATRIBUT[i], v = el.getAttribute(a);
      if (!v) continue;
      var r = asalAtr.get(el), lama = r && r[a] && r[a].hasil === v;
      if (lama && r[a].b === bahasa) continue;
      if (!lama && (bahasa === 'bm' || el.closest('[data-asal],[data-bahasa]'))) continue;
      var asal = lama ? r[a].asal : v, h = t(asal);
      if (h === asal) { if (r) delete r[a]; } else { if (!r) asalAtr.set(el, r = {}); r[a] = { asal: asal, hasil: h, b: bahasa }; }
      if (h !== v) el.setAttribute(a, h);
    }
  }
  function nod(n) {
    if (n.nodeType === 3) { nodTeks(n); return; }
    if (n.nodeType !== 1 && n.nodeType !== 9) return;
    var w = doc.createTreeWalker(n, 5), x = n;
    do {
      if (x.nodeType === 3) nodTeks(x);
      else if (x.nodeType === 1) { atribut(x); if (x.hasAttribute('data-bahasa')) suis(x); }
    } while ((x = w.nextNode()));
  }
  function olah(senarai) {
    senarai.forEach(function (m) {
      if (m.type === 'characterData') nodTeks(m.target);
      else if (m.type === 'attributes') atribut(m.target);
      else Array.prototype.forEach.call(m.addedNodes, nod);
    });
  }
  var pemerhati = new MutationObserver(olah);

  // ---------- Butang EN | BM | ع ----------
  function suis(el) {
    if (!el.firstChild) {
      el.className = (el.className + ' suis-bahasa').trim();
      el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Language / Bahasa');
      el.innerHTML = '<button type="button" data-lang="en" aria-label="English" lang="en">EN</button><button type="button" data-lang="bm" aria-label="Bahasa Melayu" lang="ms">BM</button>' +
        (A ? '<button type="button" data-lang="ar" aria-label="العربية" lang="ar">ع</button>' : '');
    }
    Array.prototype.forEach.call(el.children, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === bahasa); });
  }
  function kemas() {   // papar semula halaman dalam bahasa semasa
    var b = kiraBahasa();
    if (b === bahasa) return;
    bahasa = b;
    setHtml();
    nod(doc);
    doc.dispatchEvent(new CustomEvent('bahasa:tukar', { detail: b }));
  }
  function tukar(b) {
    pilihan = b;
    try { localStorage.setItem(KUNCI, b); } catch (e) { /* abaikan */ }
    kemas();
  }
  doc.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-bahasa] [data-lang]');
    if (b) tukar(b.getAttribute('data-lang'));
  });

  // ---------- Popup kali pertama masuk ----------
  function popup() {
    if (pilihan || !bolehSimpan || !doc.documentElement.hasAttribute('data-pilih-bahasa')) return;
    var d = doc.createElement('dialog');
    if (!d.showModal) return;
    function btn(kod, nama, ringkas, bhs) { return '<button type="button" data-pilih="' + kod + '" lang="' + bhs + '"' + (bhs === 'ar' ? ' dir="rtl"' : '') + '><b>' + nama + '</b><span aria-hidden="true">' + ringkas + '</span></button>'; }
    d.className = 'bahasa-popup';
    d.dir = 'ltr';
    d.setAttribute('data-asal', '');
    d.setAttribute('aria-labelledby', 'bp-tajuk');
    d.innerHTML = '<img src="assets/img/logo-sekolah-tinta.png" alt="Sekolah Tinta"><h2 id="bp-tajuk" tabindex="-1" autofocus>Choose your language</h2><p><span lang="ms">Pilih bahasa</span>' + (A ? ' · <span lang="ar" dir="rtl">اختر اللغة</span>' : '') + '</p>' +
      btn('en', 'English', 'EN', 'en') + btn('bm', 'Bahasa Melayu', 'BM', 'ms') + (A ? btn('ar', 'العربية', 'ع', 'ar') : '') +
      '<small>You can change this anytime at the top of the page.</small>';
    d.addEventListener('click', function (e) { var b = e.target.closest('[data-pilih]'); if (b) { tukar(b.getAttribute('data-pilih')); d.close(); } });
    d.addEventListener('close', function () { if (!pilihan) tukar('en'); d.remove(); });   // ditutup tanpa memilih = English
    doc.body.appendChild(d);
    d.showModal();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', popup); else popup();

  setHtml();
  nod(doc);
  pemerhati.observe(doc, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATRIBUT });
  // Cetakan dibuat serta-merta selepas isi disediakan: terjemah dahulu
  root.addEventListener('beforeprint', function () { olah(pemerhati.takeRecords()); });
  ['confirm', 'prompt', 'alert'].forEach(function (k) {
    var asal = root[k];
    root[k] = function (m, v) { return v === undefined ? asal.call(root, t(m)) : asal.call(root, t(m), v); };
  });

  root.Bahasa = { t: t, teks: teks, en: en, ar: ar, bahasa: function () { return bahasa; }, tukar: tukar };
})(typeof self !== 'undefined' ? self : this);
