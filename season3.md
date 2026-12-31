# TASK FINAL: Bangun Proyek Remotion "Aruna Pada — Season 3" (100% Colab Render Ready + Auto Push GitHub)

Kita akan membangun **Aruna Pada — Season 3 (Jalan-Jalan & Mengenal Dunia)** mengikuti arsitektur, kualitas visual, dan standar audio Season 2 (commit terakhir `9062f3a`). Jalankan seluruh tahap secara otomatis sampai `git push origin main` selesai—saya tidak akan mengetik perintah manual di terminal.

## ATURAN KETAT (WAJIB DIPATUHI)
1. **DILARANG RENDER LOKAL:** Jangan pernah menjalankan `npx remotion render`, `npx remotion still`, bundling video lokal, atau membuka browser/Chromium di komputer ini. Seluruh render video (.mp4) dan thumbnail (.png) hanya dilakukan di Google Colab.
2. **TANPA KOMPILASI:** Hanya buat **5 episode terpisah** (JANGAN buat kompilasi 15 menit).
3. **JAGA SEASON 1 & SEASON 2:** Dilarang merusak, menghapus, atau mengubah perilaku file, aset, manifest, maupun registrasi Composition Season 1 dan Season 2. Gunakan ulang komponen inti yang sudah ada secara modular.
4. **KEAMANAN REPO PUBLIC:** Repositori `https://github.com/eben2911/ArunaPada.git` bersifat **PUBLIC**. DILARANG ada API key (`AIza...`) atau kredensial yang hardcoded di file mana pun. Semua key dibaca dari `GEMINI_API_KEYS` di `.env` lokal yang diabaikan `.gitignore`.
5. **PORTABILITAS LINUX COLAB:** Semua aset yang dirender wajib berada di `public/` dan dipanggil via `staticFile()` dengan ejaan huruf besar/kecil (*case-sensitive*) yang 100% persis sama (0 path absolut lokal). Font tetap memakai `theme.ts` (`Nunito` & `Fredoka` via `@remotion/google-fonts`).

---

## DAFTAR 5 EPISODE SEASON 3 (TERKUNCI)
1. `S3E1-NamaKendaraan` — **Mengenal Nama Kendaraan** (Mobil, Bus, Kereta Api, Sepeda, Pesawat)
2. `S3E2-LampuLaluLintas` — **Lampu Lalu Lintas & Zebra Cross** (Merah Berhenti, Kuning Hati-hati, Hijau Jalan, Zebra Cross Tengok Kiri–Kanan)
3. `S3E3-PekerjaanSeragam` — **Pekerjaan dari Seragam** (Dokter, Pemadam Kebakaran, Koki, Polisi)
4. `S3E4-TempatUmum` — **Tempat Umum & Fungsinya** (Taman Bermain, Pasar Buah, Klinik Kesehatan, Perpustakaan)
5. `S3E5-MengenalAlam` — **Mengenal Alam** (Gunung, Sungai, Air Terjun, Danau, Pantai)

Gaya visual: 2D animasi edukasi balita (<4 tahun), *low-stimulation*, palet warna pastel hangat, gerak melandai/spring halus tanpa kilatan cepat. Spesifikasi video: **1920x1080, 30 fps, durasi ±180–210 detik per episode (+ opening bumper 3 detik)**.

---

## ALUR EKSEKUSI 5 TAHAP

### TAHAP 1 — Fondasi Visual Season 3 & Ekstensi Rig Karakter Reusable
1. **Reuse Komponen Inti Season 2:** Gunakan ulang `theme.ts`, `MilaRig.tsx`, `BoboRig.tsx`, `SoftTransition.tsx`, `SubtitleSoft.tsx`, `SvgProp.tsx`, `SoundWaveCue`, `WordBadge`, dan `EpisodeWithOpening.tsx` (bumper logo Aruna Pada 3 detik + logo pojok kiri atas sepanjang video).
2. **Ekstensi Aman Rig Karakter:** Jika diperlukan untuk Season 3 (misalnya pose menunjuk langit/jauh, pose menengok kiri–kanan saat menyeberang, atau pose telapak tangan berhenti), tambahkan props opsional baru pada `MilaRig.tsx` & `BoboRig.tsx` secara *backward-compatible* agar Season 1 & 2 tetap 100% utuh.
3. **Komponen Latar & Animasi Khusus Season 3 (di `src/season3/`):**
   - `Season3Backdrop.tsx`: Latar pastel lembut dengan 3 mode tema: `road` (jalan kota tenang & trotoar pastel untuk Ep 1–2), `town` (lingkungan kota ramah & hangat untuk Ep 3–4), dan `nature` (langit pastel lembut + horizon alam tenang untuk Ep 5).
   - `Season3ProgressDots.tsx`: Indikator progres halus di bagian bawah layar.
   - `Season3MotionStage.tsx`: Helper animasi lembut untuk kendaraan meluncur pelan (Ep 1), lampu merah–kuning–hijau menyala halus tanpa kedip tajam (Ep 2), kemunculan karakter profesi & ikon alat kerja (Ep 3), suasana gedung tempat umum (Ep 4), dan gerak alam tenang seperti aliran sungai, tirai air terjun, riak danau, serta ombak pantai pelan (Ep 5).

### TAHAP 2 — Naskah 5 Episode & Aset SVG Pastel Lengkap (`public/svg/s3/`)
1. **Buat Seluruh Aset SVG Pastel Bersih di `public/svg/s3/` (`ep1/` s.d. `ep5/`):**
   Pastikan seluruh gambar bergaya vektor pastel hangat ramah balita (senada dengan proporsi lucu & garis lembut Mila dan Bobo), XML valid, memiliki atribut `viewBox`, dan 0 referensi URL eksternal (`http://`/`https://`):
   - `ep1/` (Kendaraan):
     - `mobil.svg`: mobil pastel ceria roda empat.
     - `bus.svg`: bus kota besar dengan jendela rapi.
     - `kereta_api.svg`: lokomotif + gerbong lucu di atas rel.
     - `sepeda.svg`: sepeda anak dua roda dengan keranjang/bel.
     - `pesawat.svg`: pesawat terbang pastel + awan lembut.
   - `ep2/` (Lalu Lintas):
     - `lampu_merah.svg`, `lampu_kuning.svg`, `lampu_hijau.svg`: tiang lampu lalu lintas jelas dengan lampu aktif menyala lembut.
     - `zebra_cross.svg`: marka garis putih-hitam penyeberangan jalan.
     - `rambu_pejalan_kaki.svg`: rambu pejalan kaki ramah mata.
     - `mobil_berhenti.svg`: mobil pastel berhenti tenang di belakang garis.
   - `ep3/` (Karakter Profesi Utuh Berseragam + Ikon Alat Kerja — WAJIB sosok orang utuh dari kepala sampai kaki, BUKAN seragam kosong):
     - `dokter.svg` & `alat_stetoskop.svg`: sosok ilustrasi dokter ramah berseragam jas putih dengan stetoskop di leher.
     - `pemadam.svg` & `alat_selang.svg`: sosok ilustrasi pemadam kebakaran ramah memakai helm kuning, jaket merah bergaris reflektif, dan sepatu bot.
     - `koki.svg` & `alat_panci.svg`: sosok ilustrasi koki ramah memakai topi tinggi putih, celemek rapi, dan memegang spatula.
     - `polisi.svg` & `alat_rambu_stop.svg`: sosok ilustrasi polisi ramah memakai topi polisi, seragam rapi, dan memegang tanda pengatur jalan.
   - `ep4/` (Tempat Umum & Fungsinya):
     - `taman_bermain.svg`: taman hijau pastel dengan pohon rindang, bangku, dan ayunan.
     - `pasar_buah.svg`: kios/pasar buah warna-warni rapi berisi buah dan sayur segar.
     - `klinik_kesehatan.svg`: gedung klinik bersih dan ramah dengan simbol kesehatan lembut.
     - `perpustakaan.svg`: ruang/gedung perpustakaan hangat dengan rak penuh buku cerita.
   - `ep5/` (Bentang Alam Tenang):
     - `gunung.svg`: gunung hijau pastel berlapis dengan awan putih lembut di langit.
     - `sungai.svg`: aliran sungai biru muda berkelok dengan bebatuan kecil di tepinya.
     - `air_terjun.svg`: air terjun turun dari tebing batu dengan titik buih lembut di bawahnya.
     - `danau.svg`: hamparan danau luas yang sangat tenang dikelilingi pepohonan rindang.
     - `pantai.svg`: pantai berpasir krem hangat dengan garis ombak pastel dan langit tenang.
2. **Mesin Pemutar Modular (`src/season3/`):**
   - Buat `Season3EpisodePlayer.tsx`, `episodes.ts`, dan `timeline.ts` mengikuti pola bersih `Season2EpisodePlayer.tsx`, lengkap dengan jeda respons balita 2–3 detik (`SoundWaveCue`), `WordBadge` kata kunci, dan grid kartu ulasan di akhir episode.
   - Pastikan `Season3EpisodePlayer.tsx` **hanya memutar 1 track master audio** (`public/audio/mixed/s3/<episode>.mp3`) saat render agar ringan dan sinkron 100%.
3. **5 Manifest Terstruktur (`src/data/season3/s3e1`–`s3e5/audio_manifest.json`):**
   - Susun 13–16 segmen VO per episode (total ±65–75 segmen) dengan tempo ramah balita, pengulangan kata kunci jelas, jeda respons 2–3 detik, dan cue SFX presisi sesuai **Panduan Naskah Resmi Season 3** di bagian bawah.

### TAHAP 3 — Otomatisasi Audio VO, SFX Khusus & Mastering `-14 LUFS`
1. **Efisiensi Repo GitHub (Simpan WAV Mentah di Luar Git):**
   - Tambahkan `cache/` ke `.gitignore` agar file WAV mentah hasil TTS Season 3 disimpan di `cache/tts/s3/` (tetap tersimpan aman di lokal untuk *resume*, tetapi tidak membebani ukuran repo GitHub maupun kecepatan `git clone` di Colab).
2. **Generate Voice Over Mila (`scripts/generate_tts_s3.mjs`):**
   - Ikuti persis pola `scripts/generate_tts_s2.mjs` memakai suara Mila yang konsisten (**Sulafat**), membaca daftar key dari `GEMINI_API_KEYS` di `.env` lokal dengan rotasi token otomatis (saat `429` / `RESOURCE_EXHAUSTED` / kuota habis), delay aman (`--delay-ms 2500`), dan fitur *resume*.
   - Simpan hasil WAV jernih ke `cache/tts/s3/`.
   - **Jalankan sekarang** hingga seluruh segmen VO Season 3 selesai dibuat.
3. **Buat SFX Khusus Season 3 (`scripts/generate_s3_sfx.mjs`):**
   - Sintesis/generate SFX lembut & ramah telinga balita (*low-stimulation*, tanpa suara kaget/nyaring) ke `public/audio/sfx/s3/`:
     - Ep 1: `sfx_car_horn_soft.mp3`, `sfx_bike_bell_soft.mp3`, `sfx_train_toot_soft.mp3`, `sfx_plane_whoosh_soft.mp3`.
     - Ep 2: `sfx_traffic_chime_soft.mp3`, `sfx_crosswalk_step_soft.mp3`.
     - Ep 3: `sfx_uniform_sparkle_soft.mp3`, `sfx_badge_chime_soft.mp3`.
     - Ep 4: `sfx_park_bird_soft.mp3`, `sfx_page_turn_soft.mp3`, `sfx_shop_bell_soft.mp3`.
     - Ep 5: `sfx_breeze_soft.mp3`, `sfx_river_trickle_soft.mp3`, `sfx_waterfall_soft.mp3`, `sfx_lake_ripple_soft.mp3`, `sfx_ocean_wave_soft.mp3`.
4. **Sinkronisasi Frame, Reuse BGM & Mastering `-14 LUFS` (`scripts/prepare_audio_s3.mjs`):**
   - **Fallback Aman Jika Kuota TTS Habis:** Jika seluruh token di `generate_tts_s3.mjs` habis sebelum semua segmen selesai, buat *silent placeholder* sementara hanya untuk segmen yang masih kosong agar 5 file master tetap terbentuk valid tanpa error, dan catat status per episode (berapa segmen suara asli vs placeholder).
   - Ukur durasi asli tiap segmen via `ffprobe` dan perbarui durasi/frame ke `audio_manifest.json` Season 3.
   - **Reuse BGM:** Pakai ulang `public/audio/bgm/bgm_playful_soft.mp3` (crossfade 2 detik ke `public/audio/bgm/bgm_calm_outro.mp3`) tanpa menduplikasi file BGM.
   - Gabungkan VO + jeda respons + semua cue SFX + BGM menggunakan two-pass FFmpeg `loudnorm` (`-14 LUFS`, True Peak `-1.5 dB`) menjadi 5 master audio di `public/audio/mixed/s3/`.

### TAHAP 4 — Opening Bumper 3 Detik, Thumbnail `<Still>` & Registrasi `src/Root.tsx`
1. Daftarkan 5 Composition baru Season 3 di `src/Root.tsx` dengan `calculateMetadata` dinamis yang membaca durasi aktual file master `public/audio/mixed/s3/*.mp3` lalu **otomatis menambahkan 90 frame (bumper opening 3 detik)** dan membungkusnya dengan `EpisodeWithOpening.tsx` sehingga audio outro tidak pernah terpotong:
   - `S3E1-NamaKendaraan`
   - `S3E2-LampuLaluLintas`
   - `S3E3-PekerjaanSeragam`
   - `S3E4-TempatUmum`
   - `S3E5-MengenalAlam`
2. Buat `src/season3/Season3Thumbnails.tsx` dan daftarkan 5 komposisi `<Still>` (1280×720) untuk thumbnail YouTube: `ThumbnailS3E1`, `ThumbnailS3E2`, `ThumbnailS3E3`, `ThumbnailS3E4`, `ThumbnailS3E5`.

### TAHAP 5 — Perbarui Notebook Colab (Video + Thumbnail), Audit Anti-Error & Auto `git push`
1. **Perbarui `render_on_colab.ipynb`:**
   - Tambahkan ke-5 Composition Season 3 (`S3E1-NamaKendaraan` s.d. `S3E5-MengenalAlam`) ke dropdown `COMPOSITION_ID` di Sel 1 bersama 5 episode Season 2 yang sudah ada (tetap repo PUBLIC `https://github.com/eben2911/ArunaPada.git`, branch `main`, tanpa `GITHUB_TOKEN`, auto-deteksi GPU/CPU aman tanpa `nvidia-smi`).
   - **Tambahkan Sel 6 (Opsional — Render Thumbnail `<Still>` ke PNG):** Sediakan form dropdown `THUMBNAIL_ID` (`ALL_S3`, `ALL_S2`, `ThumbnailS3E1`–`ThumbnailS3E5`, `ThumbnailS2E1`–`ThumbnailS2E5`) yang merender still memakai `npx remotion still` menjadi `.png` dan otomatis menyalin hasilnya ke `{DRIVE_OUTPUT_DIR}/thumbnails/`.
2. **Skrip Audit Anti-Error Linux Colab (Jalankan Sebelum Commit):**
   Buat & jalankan pemeriksaan singkat (`scripts/audit_s3.mjs`) yang memverifikasi:
   - Seluruh path `staticFile(...)` yang dipanggil di `src/season3/` dan `src/data/season3/` benar-benar eksis di `public/` dengan kecocokan huruf besar/kecil (*case-sensitive*) 100% persis.
   - Seluruh file SVG di `public/svg/s3/` adalah XML valid, memiliki atribut `viewBox`, dan 0 referensi URL eksternal (`http://` / `https://`).
   - Seluruh 5 file master `public/audio/mixed/s3/*.mp3` eksis, valid saat dicek `ffprobe`, dan cocok dengan durasi `calculateMetadata` (+90 frame opening).
   - 0 file tunggal di `public/` berukuran >95 MB.
   - 0 kemunculan pola API key (`AIza...`) di seluruh file selain `.env`, serta `.env` dan `cache/` benar-benar diabaikan oleh Git.
3. **Verifikasi Kode & Auto `git push`:**
   - Jalankan `npx tsc --noEmit` dan `npx eslint src` hingga **0 error**.
   - Cek `git status` (pastikan `.env`, `cache/`, `node_modules/`, `out/`, dan `*.mp4` tidak ikut ter-stage).
   - Jalankan `git add .`, `git commit -m "feat: Aruna Pada Season 3 lengkap (5 episode, SVG, VO/SFX -14 LUFS, thumbnail & Colab)"`, lalu langsung jalankan `git push origin main`.
4. **Laporan Akhir:**
   - Tampilkan tabel 5 episode Season 3 (Composition ID, tema, durasi total + opening 3d, status VO asli vs placeholder, jumlah SFX), daftar aset SVG di `public/svg/s3/`, daftar 5 thumbnail `<Still>`, hasil audit Linux/SVG/keamanan/ukuran `public/`, hash commit terbaru di `eben2911/ArunaPada`, serta tautan langsung membuka `render_on_colab.ipynb` di Google Colab.

---

## PANDUAN NASKAH RESMI SEASON 3 (13–16 SEGMEN/EPISODE, GAYA MILA & BOBO)
Gunakan bahasa Indonesia balita yang lembut, pelan, artikulasi jelas terpenggal natural ("Mo... bil"), jeda respons 2–3 detik setelah setiap pertanyaan ke penonton, serta interaksi hangat antara Mila dan Bobo:

### Episode 1 — Mengenal Nama Kendaraan (`S3E1-NamaKendaraan`)
- **Pembuka:** Mila & Bobo berdiri di tepi jalan kota pastel, menyapa dan mengajak melihat kendaraan yang lewat.
- **Objek 1 — Mobil (`mobil.svg`):** Roda empat, berjalan di jalan raya (`SFX: klakson tin-tin lembut`). Ajak anak menirukan "Mo... bil".
- **Objek 2 — Bus (`bus.svg`):** Lebih besar dari mobil, membawa banyak orang bersama-sama.
- **Objek 3 — Kereta Api (`kereta_api.svg`):** Panjang sekali, berjalan di atas rel (`SFX: tut-tut pelan`). Ajak anak melambai saat kereta lewat.
- **Objek 4 — Sepeda (`sepeda.svg`):** Dua roda, dikayuh pelan memakai kaki (`SFX: kring-kring bel sepeda`).
- **Objek 5 — Pesawat (`pesawat.svg`):** Punya sayap, terbang tinggi di langit melewati awan (`SFX: desau lembut`). Ajak anak menengok ke atas.
- **Ulasan & Penutup:** Grid 5 kendaraan membesar halus bergantian (mobil, bus, kereta api, sepeda, pesawat), lalu Mila & Bobo melambai tenang.

### Episode 2 — Lampu Lalu Lintas & Zebra Cross (`S3E2-LampuLaluLintas`)
- **Pembuka:** Mila & Bobo berdiri aman di trotoar dekat tiang lampu lalu lintas dan zebra cross.
- **Segmen 1 — Lampu Merah (`lampu_merah.svg` + `mobil_berhenti.svg`):** Lampu atas menyala merah lembut; mobil berhenti pelan. "Merah artinya... berhenti!" Ajak anak angkat telapak tangan tanda berhenti.
- **Segmen 2 — Lampu Kuning (`lampu_kuning.svg`):** Lampu tengah menyala kuning lembut; bersiap pelan-pelan. "Kuning artinya... hati-hati."
- **Segmen 3 — Lampu Hijau (`lampu_hijau.svg`):** Lampu bawah menyala hijau lembut; mobil melaju tenang. "Hijau artinya... boleh jalan!"
- **Segmen 4 — Zebra Cross & Tengok Kiri–Kanan (`zebra_cross.svg` + `rambu_pejalan_kaki.svg`):** Memperkenalkan garis putih seperti belang zebra tempat menyeberang. Mila & Bobo berhenti dulu, tengok kiri... tengok kanan... lalu melangkah pelan sambil pegangan tangan.
- **Latihan Mini & Penutup:** Tebak pelan warna merah–kuning–hijau, ulasan singkat, lalu penutup hangat.

### Episode 3 — Pekerjaan dari Seragam (`S3E3-PekerjaanSeragam`)
- **Pembuka:** Mila & Bobo mengajak mengenal orang-orang hebat yang membantu kita di kota lewat seragamnya.
- **Profesi 1 — Dokter (`dokter.svg` + `alat_stetoskop.svg`):** Memakai jas putih bersih dan stetoskop di leher; membantu memeriksa dan merawat kita agar cepat sehat.
- **Profesi 2 — Pemadam Kebakaran (`pemadam.svg` + `alat_selang.svg`):** Memakai helm pelindung dan jaket merah bergaris terang; sigap memadamkan api dan menolong orang.
- **Profesi 3 — Koki (`koki.svg` + `alat_panci.svg`):** Memakai topi tinggi putih dan celemek rapi; memasak makanan lezat dan bergizi di dapur.
- **Profesi 4 — Polisi (`polisi.svg` + `alat_rambu_stop.svg`):** Memakai topi dan seragam rapi di tepi jalan; mengatur lalu lintas agar perjalanan tertib dan aman.
- **Ulasan & Penutup:** Tampilkan ke-4 karakter profesi berjejer (dokter, pemadam kebakaran, koki, polisi), ulangi namanya pelan-pelan, lalu berpamitan.

### Episode 4 — Tempat Umum & Fungsinya (`S3E4-TempatUmum`)
- **Pembuka:** Mila & Bobo berjalan santai mengenal tempat-tempat di kota yang bisa dikunjungi bersama keluarga.
- **Tempat 1 — Taman Bermain (`taman_bermain.svg`):** Banyak pohon hijau, rumput, dan ayunan; tempat bermain santai dan menghirup udara segar (`SFX: burung jauh lembut`).
- **Tempat 2 — Pasar Buah (`pasar_buah.svg`):** Penuh buah segar dan sayur warna-warni; tempat membeli bahan makanan (`SFX: lonceng pintu lembut`).
- **Tempat 3 — Klinik Kesehatan (`klinik_kesehatan.svg`):** Ruangan bersih dan tenang tempat bertemu dokter untuk memeriksa kesehatan.
- **Tempat 4 — Perpustakaan (`perpustakaan.svg`):** Banyak rak berisi buku cerita; tempat membaca dengan suara pelan dan tenang (`SFX: buka halaman kertas`).
- **Ulasan & Penutup:** Grid 4 tempat umum beserta fungsinya, ajak anak menyebut tempat favoritnya, lalu melambai tenang.

### Episode 5 — Mengenal Alam (`S3E5-MengenalAlam`)
- **Pembuka:** Mila & Bobo mengajak melihat keindahan alam yang tenang di sekitar kita.
- **Alam 1 — Gunung (`gunung.svg`):** Sangat tinggi, berwarna hijau, dekat dengan awan putih di langit (`SFX: angin sepoi halus`).
- **Alam 2 — Sungai (`sungai.svg`):** Air jernih yang mengalir panjang berkelok-kelok melewati bebatuan (`SFX: gemericik air pelan`).
- **Alam 3 — Air Terjun (`air_terjun.svg`):** Air yang turun dari tebing tinggi seperti tirai air yang segar (`SFX: aliran air terjun lembut`).
- **Alam 4 — Danau (`danau.svg`):** Hamparan air luas yang sangat tenang dikelilingi pepohonan rindang (`SFX: riak air halus`).
- **Alam 5 — Pantai (`pantai.svg`):** Pasir lembut yang hangat bertemu ombak air laut yang datang dan pergi pelan (`SFX: desir ombak tenang`).
- **Ulasan & Penutup:** Grid 5 pemandangan alam membesar halus bergantian, tarik napas tenang bersama Mila & Bobo, lalu penutup lembut mengakhiri Season 3.