export const testDetails = {
  'Performance': {
    'Page Load Time': {
      scenario: 'Pengukuran Waktu Muat Halaman',
      preConditions: 'Browser Chrome Headless telah diluncurkan; URL target dapat diakses',
      testSteps: '1. Buka browser Chrome Headless\n2. Navigasi ke URL target\n3. Tunggu hingga semua jaringan selesai (network idle)\n4. Hitung total waktu muat halaman',
      expectedResult: 'Halaman harus dimuat dalam waktu kurang dari 3 detik untuk pengalaman pengguna yang optimal',
    },
    'Time to First Byte (TTFB)': {
      scenario: 'Tes Waktu Respons Server (TTFB)',
      preConditions: 'Server yang menampung website berjalan normal; DNS dapat di-resolve dengan benar',
      testSteps: '1. Kirim permintaan HTTP ke URL target\n2. Hitung waktu dari permintaan hingga byte pertama diterima\n3. Catat nilai TTFB',
      expectedResult: 'TTFB harus di bawah 800ms untuk respons server yang cepat',
    },
    'DOM Content Loaded': {
      scenario: 'Tes Kecepatan Parsing DOM',
      preConditions: 'Browser Chrome Headless telah diluncurkan; URL target dapat diakses',
      testSteps: '1. Navigasi ke URL target\n2. Pantau event DOMContentLoaded\n3. Hitung waktu dari awal navigasi hingga DOM siap',
      expectedResult: 'DOM harus ter-parse dan siap dalam waktu kurang dari 2 detik',
    },
    'DOM Size': {
      scenario: 'Pemeriksaan Jumlah Elemen DOM',
      preConditions: 'Halaman telah dimuat sepenuhnya di browser',
      testSteps: '1. Hitung semua elemen DOM pada halaman\n2. Bandingkan dengan ambang batas optimal\n3. Tandai jika DOM terlalu besar',
      expectedResult: 'DOM harus memiliki kurang dari 1500 elemen untuk performa optimal',
    },
    'Page Weight': {
      scenario: 'Pemeriksaan Ukuran Transfer Halaman',
      preConditions: 'Halaman telah dimuat sepenuhnya dengan semua resource',
      testSteps: '1. Hitung total ukuran transfer halaman\n2. Termasuk HTML, CSS, JS, gambar, font\n3. Bandingkan dengan ambang batas optimal',
      expectedResult: 'Ukuran halaman harus di bawah 500 KB untuk loading yang cepat',
    },
    'Image Optimization': {
      scenario: 'Analisis Optimasi Gambar',
      preConditions: 'Halaman dimuat dengan semua gambar telah dirender',
      testSteps: '1. Pindai semua elemen img pada halaman\n2. Periksa apakah dimensi gambar melebihi ukuran tampilan 2x\n3. Verifikasi atribut lazy loading ada\n4. Hitung gambar yang tidak dioptimasi dan tanpa lazy-load',
      expectedResult: 'Semua gambar harus berukuran tepat dan memiliki atribut loading="lazy"',
    },
    'Resource Count': {
      scenario: 'Analisis Jumlah Permintaan HTTP',
      preConditions: 'Halaman dimuat sepenuhnya dengan semua permintaan jaringan selesai',
      testSteps: '1. Hitung semua permintaan resource (CSS, JS, gambar, font, API)\n2. Bandingkan dengan ambang batas performa',
      expectedResult: 'Kurang dari 50 permintaan HTTP untuk performa optimal',
    },
  },
  'Console Errors': {
    'Console Errors': {
      scenario: 'Deteksi Error pada Console JavaScript',
      preConditions: 'Browser Chrome Headless diluncurkan; monitoring console diaktifkan',
      testSteps: '1. Navigasi ke URL target\n2. Pantau semua pemanggilan console.error()\n3. Tangkap pesan error dan stack trace\n4. Hitung total error selama loading halaman',
      expectedResult: 'Nol error console — tidak ada error JavaScript runtime yang terjadi',
    },
    'Console Warnings': {
      scenario: 'Deteksi Peringatan pada Console JavaScript',
      preConditions: 'Browser Chrome Headless diluncurkan; monitoring console diaktifkan',
      testSteps: '1. Navigasi ke URL target\n2. Pantau semua pemanggilan console.warn()\n3. Tangkap pesan peringatan\n4. Hitung total peringatan',
      expectedResult: 'Nol atau minimal peringatan console — tidak ada API deprecated atau potensi masalah',
    },
    'Uncaught Exceptions': {
      scenario: 'Deteksi Exception Tertangkap',
      preConditions: 'Browser Chrome Headless diluncurkan; listener page error aktif',
      testSteps: '1. Navigasi ke URL target\n2. Dengarkan event window.onerror dan unhandledrejection\n3. Tangkap pesan exception dan stack trace\n4. Laporkan semua exception yang tidak tertangkap',
      expectedResult: 'Nol exception tidak tertangkap — semua error harus ditangani dengan try/catch',
    },
  },
  'Broken Links & Resources': {
    'Internal Links': {
      scenario: 'Validasi Link Internal',
      preConditions: 'Halaman dimuat sepenuhnya; semua elemen anchor telah di-parse',
      testSteps: '1. Ekstrak semua link anchor internal (same origin)\n2. Kirim permintaan HEAD ke setiap link (maks 30)\n3. Periksa kode status HTTP response\n4. Tandai link yang mengembalikan 4xx atau 5xx',
      expectedResult: 'Semua link internal harus mengembalikan 200 OK — tidak ada link rusak',
    },
    'Resource Loading': {
      scenario: 'Deteksi Kegagalan Loading Resource',
      preConditions: 'Browser Chrome Headless diluncurkan; listener request failure aktif',
      testSteps: '1. Navigasi ke URL target\n2. Pantau semua permintaan jaringan via event requestfailed Puppeteer\n3. Tangkap URL dan alasan kegagalan\n4. Laporkan semua resource yang gagal dimuat',
      expectedResult: 'Semua resource (CSS, JS, gambar, font) harus berhasil dimuat',
    },
    '404 Detection': {
      scenario: 'Deteksi Halaman 404',
      preConditions: 'Halaman dimuat dan konten telah dirender',
      testSteps: '1. Periksa teks body halaman untuk keyword "404" dan "not found"\n2. Verifikasi halaman tidak menampilkan error 404\n3. Konfirmasi URL mengembalikan konten yang valid',
      expectedResult: 'Halaman harus mengembalikan konten yang valid — tidak ada error 404 Not Found',
    },
    'Empty Links': {
      scenario: 'Pemeriksaan Link Kosong atau Placeholder',
      preConditions: 'Halaman dimuat sepenuhnya; semua elemen anchor telah di-parse',
      testSteps: '1. Pindai semua elemen anchor\n2. Periksa href kosong (""), href="#", atau tidak ada atribut href\n3. Tandai link dengan teks tetapi tanpa tujuan yang valid',
      expectedResult: 'Tidak ada link kosong atau placeholder — semua link harus memiliki href yang valid',
    },
    'Contact Links': {
      scenario: 'Validasi Link Mailto dan Tel',
      preConditions: 'Halaman dimuat sepenuhnya; semua elemen anchor telah di-parse',
      testSteps: '1. Cari semua link mailto: dan tel:\n2. Periksa apakah alamat email atau nomor telepon ada setelah prefix\n3. Tandai link mailto: atau tel: yang kosong',
      expectedResult: 'Semua link kontak harus berisi alamat email atau nomor telepon yang valid',
    },
  },
  'Accessibility': {
    'Image Alt Text': {
      scenario: 'Pemeriksaan Aksesibilitas Alt Text Gambar',
      preConditions: 'Halaman dimuat sepenuhnya dengan semua gambar dirender',
      testSteps: '1. Pindai semua elemen img pada halaman\n2. Periksa apakah atribut alt ada\n3. Tandai gambar yang tidak memiliki alt text\n4. Hitung gambar dengan alt kosong vs tidak ada alt',
      expectedResult: 'Semua gambar harus memiliki atribut alt untuk aksesibilitas screen reader (WCAG 1.1.1)',
    },
    'Form Labels': {
      scenario: 'Pemeriksaan Asosiasi Label Input Form',
      preConditions: 'Halaman dimuat dengan semua elemen form dirender',
      testSteps: '1. Cari semua elemen input, select, textarea\n2. Periksa label yang terasosiasi (label[for], aria-label, aria-labelledby, title, atau label pembungkus)\n3. Tandai input tanpa asosiasi label',
      expectedResult: 'Semua input form harus memiliki label terasosiasi untuk aksesibilitas screen reader (WCAG 3.3.2)',
    },
    'Button Text': {
      scenario: 'Pemeriksaan Teks Aksesibel Button',
      preConditions: 'Halaman dimuat dengan semua elemen button dirender',
      testSteps: '1. Pindai semua elemen button\n2. Periksa konten teks, aria-label, atau atribut title\n3. Tandai button tanpa teks aksesibel',
      expectedResult: 'Semua button harus memiliki teks aksesibel untuk screen reader (WCAG 4.1.2)',
    },
    'H1 Heading': {
      scenario: 'Pemeriksaan Kehadiran Heading H1',
      preConditions: 'Halaman dimuat sepenuhnya dan DOM telah di-parse',
      testSteps: '1. Hitung semua elemen h1 pada halaman\n2. Verifikasi hanya ada satu h1\n3. Tandai jika tidak ada atau lebih dari satu elemen h1',
      expectedResult: 'Tepat satu heading H1 harus ada per halaman (WCAG 1.3.1)',
    },
    'Heading Order': {
      scenario: 'Pemeriksaan Urutan Hierarki Heading',
      preConditions: 'Halaman dimuat dengan semua elemen heading dirender',
      testSteps: '1. Ekstrak semua elemen heading (h1-h6) dalam urutan DOM\n2. Periksa apakah level heading berurutan (tidak ada yang melompat)\n3. Tandai lompatan seperti h2 → h4',
      expectedResult: 'Heading harus berurutan logis tanpa melompat level (WCAG 1.3.1)',
    },
    'Link Text': {
      scenario: 'Pemeriksaan Teks Aksesibel Link',
      preConditions: 'Halaman dimuat dengan semua elemen anchor dirender',
      testSteps: '1. Pindai semua elemen anchor\n2. Periksa konten teks, aria-label, title, atau img[alt]\n3. Tandai link tanpa teks aksesibel',
      expectedResult: 'Semua link harus memiliki teks deskriptif yang aksesibel (WCAG 2.4.4)',
    },
    'Color Contrast': {
      scenario: 'Analisis Rasio Kontras Warna',
      preConditions: 'Halaman dimuat sepenuhnya dengan CSS telah diterapkan',
      testSteps: '1. Sampel hingga 100 elemen teks (p, span, a, button, label, heading, li, td)\n2. Hitung luminance untuk warna teks dan background\n3. Hitung rasio kontras WCAG\n4. Tandai elemen dengan rasio di bawah 4.5:1',
      expectedResult: 'Semua teks harus memiliki rasio kontras minimal 4.5:1 (WCAG 1.4.3)',
    },
    'HTML Lang Attribute': {
      scenario: 'Pemeriksaan Atribut Bahasa HTML',
      preConditions: 'Halaman dimuat; elemen HTML tersedia',
      testSteps: '1. Periksa apakah elemen html memiliki atribut lang\n2. Verifikasi nilai lang valid\n3. Tandai jika tidak ada',
      expectedResult: 'Elemen HTML harus memiliki atribut lang untuk pengucapan screen reader (WCAG 3.1.1)',
    },
  },
  'SEO': {
    'Title Tag': {
      scenario: 'Pemeriksaan Tag Title untuk SEO',
      preConditions: 'Halaman dimuat sepenuhnya; HTML head telah di-parse',
      testSteps: '1. Periksa apakah tag title ada di head\n2. Ukur panjang teks title\n3. Verifikasi panjang antara 30-60 karakter',
      expectedResult: 'Tag title harus ada dengan panjang 30-60 karakter untuk SEO optimal',
    },
    'Meta Description': {
      scenario: 'Pemeriksaan Meta Description untuk SEO',
      preConditions: 'Halaman dimuat sepenuhnya; HTML head telah di-parse',
      testSteps: '1. Periksa apakah meta[name="description"] ada\n2. Ukur panjang teks deskripsi\n3. Verifikasi panjang antara 70-160 karakter',
      expectedResult: 'Meta description harus ada dengan panjang 70-160 karakter',
    },
    'Canonical URL': {
      scenario: 'Pemeriksaan Tag Canonical URL',
      preConditions: 'Halaman dimuat sepenuhnya; HTML head telah di-parse',
      testSteps: '1. Periksa apakah link[rel="canonical"] ada\n2. Verifikasi URL canonical valid\n3. Tandai jika tidak ada',
      expectedResult: 'Canonical URL harus ada untuk mencegah masalah duplikasi konten',
    },
    'Open Graph Tags': {
      scenario: 'Pemeriksaan Tag Open Graph untuk Social Sharing',
      preConditions: 'Halaman dimuat sepenuhnya; HTML head telah di-parse',
      testSteps: '1. Periksa meta[property="og:title"]\n2. Periksa meta[property="og:description"]\n3. Periksa meta[property="og:image"]\n4. Hitung tag OG lengkap vs yang hilang',
      expectedResult: 'Ketiga tag OG penting (title, description, image) harus ada',
    },
    'Twitter Card': {
      scenario: 'Pemeriksaan Meta Tag Twitter Card',
      preConditions: 'Halaman dimuat sepenuhnya; HTML head telah di-parse',
      testSteps: '1. Periksa meta[name="twitter:card"]\n2. Verifikasi nilai twitter:card valid (summary, summary_large_image, dll.)',
      expectedResult: 'Meta tag Twitter Card harus ada untuk berbagi di media sosial',
    },
    'Viewport Meta': {
      scenario: 'Pemeriksaan Meta Tag Viewport',
      preConditions: 'Halaman dimuat sepenuhnya; HTML head telah di-parse',
      testSteps: '1. Periksa meta[name="viewport"]\n2. Verifikasi konten viewport mencakup width dan initial-scale',
      expectedResult: 'Meta tag viewport harus ada untuk rendering yang mobile-friendly',
    },
    'Structured Data': {
      scenario: 'Pemeriksaan Structured Data Schema.org',
      preConditions: 'Halaman dimuat sepenuhnya; semua script tag telah di-parse',
      testSteps: '1. Cari semua elemen script[type="application/ld+json"]\n2. Hitung blok structured data\n3. Verifikasi JSON-LD valid',
      expectedResult: 'Minimal satu blok JSON-LD structured data harus ada untuk rich snippet',
    },
    'H1 Heading': {
      scenario: 'Pemeriksaan Heading H1 untuk SEO',
      preConditions: 'Halaman dimuat sepenuhnya; DOM telah di-parse',
      testSteps: '1. Periksa apakah elemen h1 ada\n2. Ekstrak konten teks h1\n3. Tandai jika tidak ada atau kosong',
      expectedResult: 'Heading H1 harus ada dengan teks deskriptif untuk SEO',
    },
    'Internal & External Links': {
      scenario: 'Analisis Jumlah Link Internal dan Eksternal',
      preConditions: 'Halaman dimuat sepenuhnya; semua elemen anchor telah di-parse',
      testSteps: '1. Hitung link internal (same origin atau path relatif)\n2. Hitung link eksternal (http/https ke domain lain)\n3. Verifikasi kedua jenis link ada',
      expectedResult: 'Halaman harus memiliki campuran link internal dan eksternal yang sehat',
    },
    'Robots Meta': {
      scenario: 'Pemeriksaan Meta Tag Robots',
      preConditions: 'Halaman dimuat sepenuhnya; HTML head telah di-parse',
      testSteps: '1. Periksa meta[name="robots"]\n2. Verifikasi directive robots tidak mengandung noindex\n3. Tandai jika halaman diblokkir dari indexing',
      expectedResult: 'Halaman harus dapat di-index oleh mesin pencari (tidak ada directive noindex)',
    },
  },
  'Security': {
    'HTTPS Protocol': {
      scenario: 'Verifikasi Protokol HTTPS',
      preConditions: 'URL target dapat diakses; sertifikat SSL terpasang (jika HTTPS)',
      testSteps: '1. Periksa apakah URL menggunakan protokol https://\n2. Verifikasi sertifikat SSL/TLS valid\n3. Tandai jika situs hanya menggunakan HTTP',
      expectedResult: 'Situs harus menggunakan HTTPS dengan sertifikat SSL valid untuk enkripsi data',
    },
    'HSTS Header': {
      scenario: 'Pemeriksaan Header Strict-Transport-Security',
      preConditions: 'Halaman dimuat melalui HTTPS; header respons tersedia',
      testSteps: '1. Periksa header respons HTTP untuk Strict-Transport-Security\n2. Verifikasi max-age HSTS cukup\n3. Tandai jika tidak ada',
      expectedResult: 'Header HSTS harus ada untuk memaksa koneksi HTTPS',
    },
    'X-Content-Type-Options': {
      scenario: 'Pemeriksaan Header X-Content-Type-Options',
      preConditions: 'Halaman dimuat; header respons HTTP tersedia',
      testSteps: '1. Periksa header respons untuk X-Content-Type-Options\n2. Verifikasi nilainya "nosniff"\n3. Tandai jika tidak ada',
      expectedResult: 'X-Content-Type-Options: nosniff harus diset untuk mencegah MIME sniffing',
    },
    'X-Frame-Options': {
      scenario: 'Pemeriksaan Header X-Frame-Options',
      preConditions: 'Halaman dimuat; header respons HTTP tersedia',
      testSteps: '1. Periksa header respons untuk X-Frame-Options\n2. Verifikasi nilainya DENY atau SAMEORIGIN\n3. Tandai jika tidak ada',
      expectedResult: 'X-Frame-Options harus diset untuk mencegah serangan clickjacking',
    },
    'Content-Security-Policy': {
      scenario: 'Pemeriksaan Header Content-Security-Policy',
      preConditions: 'Halaman dimuat; header respons HTTP tersedia',
      testSteps: '1. Periksa header respons untuk Content-Security-Policy\n2. Verifikasi directive CSP ada\n3. Tandai jika tidak ada',
      expectedResult: 'Header CSP harus ada untuk mencegah serangan XSS dan data injection',
    },
    'X-XSS-Protection': {
      scenario: 'Pemeriksaan Header X-XSS-Protection',
      preConditions: 'Halaman dimuat; header respons HTTP tersedia',
      testSteps: '1. Periksa header respons untuk X-XSS-Protection\n2. Verifikasi nilai mencakup "1; mode=block"\n3. Tandai jika tidak ada',
      expectedResult: 'Header X-XSS-Protection harus diset untuk filtering XSS browser lama',
    },
    'Referrer-Policy': {
      scenario: 'Pemeriksaan Header Referrer-Policy',
      preConditions: 'Halaman dimuat; header respons HTTP tersedia',
      testSteps: '1. Periksa header respons untuk Referrer-Policy\n2. Verifikasi nilai policy diset\n3. Tandai jika tidak ada',
      expectedResult: 'Referrer-Policy harus diset untuk mengontrol kebocoran informasi referrer',
    },
    'Permissions-Policy': {
      scenario: 'Pemeriksaan Header Permissions-Policy',
      preConditions: 'Halaman dimuat; header respons HTTP tersedia',
      testSteps: '1. Periksa header respons untuk Permissions-Policy atau Feature-Policy\n2. Verifikasi permission restriktif diset\n3. Tandai jika tidak ada',
      expectedResult: 'Permissions-Policy harus diset untuk membatasi akses fitur browser',
    },
    'Mixed Content': {
      scenario: 'Pemeriksaan Keamanan Mixed Content',
      preConditions: 'Halaman dimuat melalui HTTPS; semua resource telah diambil',
      testSteps: '1. Periksa apakah halaman dilayani melalui HTTPS\n2. Pindai semua elemen img, script, link, iframe\n3. Tandai resource yang dimuat melalui HTTP di halaman HTTPS',
      expectedResult: 'Tidak ada mixed content — semua resource di halaman HTTPS harus menggunakan HTTPS',
    },
  },
  'Responsive Design': {
    'Mobile (375px)': {
      scenario: 'Tes Layout Viewport Mobile (375px)',
      preConditions: 'Halaman dimuat sepenuhnya; viewport Chrome Headless diset ke 375x667',
      testSteps: '1. Set viewport ke 375x667 (ukuran iPhone SE)\n2. Tunggu reflow layout\n3. Periksa scrollbar horizontal\n4. Deteksi elemen yang lebih lebar dari viewport\n5. Periksa ukuran tap target (min 40x40px)\n6. Periksa ukuran font teks (min 12px)',
      expectedResult: 'Halaman harus pas dalam lebar 375px tanpa scroll horizontal; tap target >= 40px; teks >= 12px',
    },
    'Tablet (768px)': {
      scenario: 'Tes Layout Viewport Tablet (768px)',
      preConditions: 'Halaman dimuat sepenuhnya; viewport Chrome Headless diset ke 768x1024',
      testSteps: '1. Set viewport ke 768x1024 (ukuran iPad)\n2. Tunggu reflow layout\n3. Periksa scrollbar horizontal\n4. Deteksi elemen yang lebih lebar dari viewport\n5. Periksa ukuran tap target\n6. Periksa ukuran font teks',
      expectedResult: 'Halaman harus pas dalam lebar 768px tanpa scroll horizontal',
    },
    'Desktop (1920px)': {
      scenario: 'Tes Layout Viewport Desktop (1920px)',
      preConditions: 'Halaman dimuat sepenuhnya; viewport Chrome Headless diset ke 1920x1080',
      testSteps: '1. Set viewport ke 1920x1080 (Full HD)\n2. Tunggu reflow layout\n3. Periksa scrollbar horizontal\n4. Deteksi elemen yang lebih lebar dari viewport\n5. Verifikasi konten memanfaatkan lebar yang tersedia',
      expectedResult: 'Halaman harus tampil dengan benar di 1920px tanpa scroll horizontal',
    },
    'Viewport Meta Tag': {
      scenario: 'Pemeriksaan Meta Tag Viewport Responsif',
      preConditions: 'Halaman dimuat; HTML head telah di-parse',
      testSteps: '1. Periksa meta[name="viewport"]\n2. Verifikasi konten viewport mencakup width=device-width\n3. Tandai jika tidak ada atau salah',
      expectedResult: 'Meta tag viewport harus ada dengan width=device-width untuk desain responsif',
    },
    'Media Queries': {
      scenario: 'Pemeriksaan Penggunaan CSS Media Queries',
      preConditions: 'Halaman dimuat sepenuhnya; semua stylesheet telah di-parse',
      testSteps: '1. Pindai semua stylesheet CSS yang dimuat\n2. Hitung aturan @media\n3. Verifikasi breakpoint responsif didefinisikan',
      expectedResult: 'CSS harus mengandung media queries untuk breakpoint responsif',
    },
  },
  'Forms & Inputs': {
    'Forms Present': {
      scenario: 'Deteksi Elemen Form',
      preConditions: 'Halaman dimuat sepenuhnya; semua elemen form dirender',
      testSteps: '1. Hitung semua elemen form pada halaman\n2. Hitung semua elemen input, select, textarea\n3. Laporkan total form dan input',
      expectedResult: 'Form harus ada dan terstruktur dengan benar jika halaman membutuhkan input pengguna',
    },
    'Form Action': {
      scenario: 'Pemeriksaan Atribut Action Form',
      preConditions: 'Halaman dimuat dengan elemen form ada',
      testSteps: '1. Pindai semua elemen form\n2. Periksa apakah atribut action diset\n3. Tandai form tanpa action (mungkin mengandalkan submit via JS)',
      expectedResult: 'Semua form harus memiliki atribut action atau handler JavaScript yang jelas',
    },
    'Input Types': {
      scenario: 'Pemeriksaan Atribut Type Input',
      preConditions: 'Halaman dimuat dengan elemen input ada',
      testSteps: '1. Pindai semua elemen input\n2. Periksa apakah atribut type ada\n3. Tandai input tanpa type (default ke text)',
      expectedResult: 'Semua elemen input harus memiliki atribut type eksplisit untuk rendering yang benar',
    },
    'Required Field Labels': {
      scenario: 'Pemeriksaan Label Field Wajib Form',
      preConditions: 'Halaman dimuat dengan input yang memiliki atribut required',
      testSteps: '1. Cari semua input dengan atribut required\n2. Periksa label terasosiasi (label[for], aria-label, label pembungkus)\n3. Tandai input wajib tanpa label',
      expectedResult: 'Semua field wajib harus memiliki label terasosiasi untuk aksesibilitas',
    },
    'Autocomplete Attributes': {
      scenario: 'Pemeriksaan Atribut Autocomplete untuk Input Sensitif',
      preConditions: 'Halaman dimuat dengan input email, password, atau tel ada',
      testSteps: '1. Cari input dengan type email, password, tel, atau name="username"\n2. Periksa apakah atribut autocomplete ada\n3. Tandai input sensitif tanpa autocomplete',
      expectedResult: 'Input sensitif harus memiliki atribut autocomplete untuk UX dan keamanan yang lebih baik',
    },
    'Password Min Length': {
      scenario: 'Pemeriksaan Panjang Minimal Field Password',
      preConditions: 'Halaman dimuat dengan input field password ada',
      testSteps: '1. Cari semua input type password\n2. Periksa atribut minlength\n3. Verifikasi minlength minimal 8 karakter\n4. Tandai field password tanpa minlength yang memadai',
      expectedResult: 'Field password harus memiliki minlength="8" atau lebih besar untuk keamanan',
    },
    'Submit Buttons': {
      scenario: 'Pemeriksaan Kehadiran Tombol Submit Form',
      preConditions: 'Halaman dimuat dengan elemen form ada',
      testSteps: '1. Pindai semua elemen form\n2. Periksa button[type="submit"] atau input[type="submit"]\n3. Tandai form tanpa tombol submit',
      expectedResult: 'Semua form harus memiliki tombol submit untuk pengiriman form yang benar',
    },
  },
  'Content Quality': {
    'Content Volume': {
      scenario: 'Analisis Volume Konten Halaman',
      preConditions: 'Halaman dimuat sepenuhnya; semua konten teks dirender',
      testSteps: '1. Ekstrak semua teks yang terlihat dari body halaman\n2. Hitung total kata dan karakter\n3. Bandingkan dengan ambang batas konten minimum',
      expectedResult: 'Halaman harus memiliki minimal 300 kata konten yang bermakna untuk SEO',
    },
    'Placeholder Text': {
      scenario: 'Deteksi Teks Placeholder',
      preConditions: 'Halaman dimuat sepenuhnya; semua konten teks dirender',
      testSteps: '1. Pindai teks halaman untuk frasa placeholder umum (lorem ipsum, dolor sit amet, dummy content)\n2. Tandai teks placeholder yang ditemukan',
      expectedResult: 'Tidak boleh ada teks placeholder — semua konten harus nyata dan bermakna',
    },
    'Empty Sections': {
      scenario: 'Deteksi Section Kosong',
      preConditions: 'Halaman dimuat sepenuhnya; semua elemen DOM dirender',
      testSteps: '1. Pindai semua elemen section, div, article, main\n2. Periksa apakah elemen memiliki konten teks atau anak media\n3. Tandai elemen terlihat tanpa konten dan tinggi > 50px',
      expectedResult: 'Tidak boleh ada section kosong yang terlihat di halaman',
    },
    'TODO/FIXME Comments': {
      scenario: 'Deteksi Komentar TODO dan FIXME',
      preConditions: 'Halaman dimuat sepenuhnya; source HTML tersedia',
      testSteps: '1. Pindai source code HTML untuk komentar TODO, FIXME, HACK, XXX\n2. Hitung kemunculan\n3. Tandai jika ditemukan',
      expectedResult: 'Tidak boleh ada komentar TODO, FIXME, atau HACK dalam kode produksi',
    },
    'Heading Structure': {
      scenario: 'Analisis Struktur Konten Heading',
      preConditions: 'Halaman dimuat sepenuhnya; semua elemen heading dirender',
      testSteps: '1. Hitung semua elemen heading h1-h6\n2. Verifikasi minimal 3 heading ada\n3. Periksa teks heading deskriptif',
      expectedResult: 'Halaman harus memiliki beberapa heading (h1-h6) untuk struktur konten yang benar',
    },
    'Copyright Year': {
      scenario: 'Pemeriksaan Tahun Copyright',
      preConditions: 'Halaman dimuat sepenuhnya; teks footer tersedia',
      testSteps: '1. Cari teks halaman untuk simbol copyright (©) diikuti tahun\n2. Bandingkan tahun yang ditemukan dengan tahun sekarang\n3. Tandai jika tahun copyright sudah kedaluwarsa',
      expectedResult: 'Tahun copyright harus merupakan tahun sekarang atau tahun sekarang ada dalam teks',
    },
    'Contact Information': {
      scenario: 'Pemeriksaan Kehadiran Informasi Kontak',
      preConditions: 'Halaman dimuat sepenuhnya; semua konten teks dirender',
      testSteps: '1. Pindai teks halaman untuk pola email (xxx@xxx.xxx)\n2. Pindai teks halaman untuk pola nomor telepon\n3. Laporkan jika info kontak ada',
      expectedResult: 'Halaman harus berisi minimal satu bentuk informasi kontak (email atau telepon)',
    },
    'Readability': {
      scenario: 'Analisis Keterbacaan Konten',
      preConditions: 'Halaman dimuat sepenuhnya; konten teks diekstrak',
      testSteps: '1. Pisahkan teks halaman menjadi kalimat\n2. Hitung kata per kalimat\n3. Hitung rata-rata kata per kalimat\n4. Tandai jika rata-rata melebihi 25 kata',
      expectedResult: 'Panjang kalimat rata-rata harus di bawah 25 kata untuk keterbacaan yang baik',
    },
  },
}

export function enrichTest(categoryName, test) {
  const details = testDetails[categoryName]?.[test.name]
  if (!details) {
    return {
      ...test,
      scenario: test.name,
      preConditions: 'Tidak tersedia',
      testSteps: 'Eksekusi tes otomatis',
      expectedResult: 'Tes harus lulus',
      actualResult: test.value ? `${test.value} — ${test.message || ''}` : (test.message || ''),
    }
  }
  return {
    ...test,
    scenario: details.scenario,
    preConditions: details.preConditions,
    testSteps: details.testSteps,
    expectedResult: details.expectedResult,
    actualResult: test.value ? `${test.value} — ${test.message || ''}` : (test.message || ''),
  }
}
