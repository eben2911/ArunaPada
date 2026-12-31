# Checklist Audio Standar (Season 1 · Episode 1–5)

Gunakan daftar ini saat mengunduh atau menyiapkan file musik latar (BGM) dan efek suara (SFX).
Simpan setiap file di folder yang sesuai dengan **nama file yang persis sama** agar langsung terhubung saat episode dirakit di Remotion.

> **Tips Ramah Balita (Low-Stimulation):**
> - Hindari efek suara yang terlalu tajam, melengking, kaget (*jumpscare*), atau bising.
> - Setelah semua file BGM dan SFX terkumpul, jalankan normalisasi loudness agar volumenya seragam ke standar YouTube `-14 LUFS` (True Peak `-1.5 dB`):
>   ```powershell
>   npx tsx scripts/normalize-audio.ts public/audio/bgm --inplace
>   npx tsx scripts/normalize-audio.ts public/audio/sfx --inplace
>   ```
> - Standar volume mixing di Remotion diatur terpusat pada `src/design/audioConfig.ts`:
>   - **TTS Narator Mila:** `1.0`
>   - **SFX:** `0.65`
>   - **BGM:** `0.15`

---

## 1. Musik Latar / BGM (`public/audio/bgm/`)

| Status | Nama File | Episode | Fungsi & Karakter Suara Ideal |
| :---: | :--- | :--- | :--- |
| [ ] | `bgm_playful_soft.mp3` | Ep 1, Ep 3, Ep 5 | Musik latar ruang bermain hangat (marimba, kalimba, atau ukulele lembut; tempo santai 75–90 BPM; *loopable*; tanpa drum keras). |
| [ ] | `bgm_park_sunny.mp3` | Ep 2, Ep 4 | Musik latar taman cerah tapi tenang (gitar akustik lembut / glockenspiel halus; tempo 80–95 BPM; *loopable*). |
| [ ] | `bgm_calm_outro.mp3` | Ep 1–5 | Musik penutup lembut (crossfade 2 detik masuk di Outro & fade-out 2 detik di akhir saat Mila & Bobo pamit). |

---

## 2. SFX Umum, Transisi & Reaksi Bobo (`public/audio/sfx/`)

| Status | Nama File | Episode | Fungsi & Karakter Suara Ideal |
| :---: | :--- | :--- | :--- |
| [ ] | `sfx_pop.mp3` | Ep 1–5 | Bunyi "pop" kayu/gelembung lembut saat kotak dibuka atau objek muncul di layar. |
| [ ] | `sfx_sparkle_correct.mp3` | Ep 1–5 | Denting lembut (xylophone/chime naik) saat hewan terungkap, jawaban benar, atau momen pujian. |
| [ ] | `sfx_whoosh_gentle.mp3` | Ep 1–5 | Sapuan angin lembut saat transisi adegan atau objek bergeser masuk. |
| [ ] | `sfx_bobo_giggle.mp3` | Ep 1–5 | Cekikikan/tawa kecil menggemaskan untuk reaksi Bobo (`expression="laughing"`). |
| [ ] | `sfx_bobo_hmm.mp3` | Ep 1–5 | Nada naik lembut / gumaman ramah saat Bobo penasaran menebak (`expression="curious"`). |
| [ ] | `sfx_bobo_clap.mp3` | Ep 1–5 | Tepuk tangan lembut & ceria saat Bobo bertepuk tangan (`bodyPose="clap"`). |
| [ ] | `sfx_bobo_boing.mp3` | Ep 1–5 | Pantulan empuk lembut (tidak melengking) saat Bobo melompat (`bodyPose="jump"`). |
| [x] | `sfx_bobo_aww.mp3` | Ep 5 | Reaksi sedih/empati lembut saat balon meletus (`expression="sad"`). |

---

## 3. SFX Khusus Per Episode (`public/audio/sfx/`)

### Episode 1 — Suara Hewan
| Status | Nama File | Fungsi & Karakter Suara Ideal |
| :---: | :--- | :--- |
| [ ] | `sfx_box_shake.mp3` | Bunyi goyangan/ketukan lembut kotak kejutan sebelum dibuka (`GiftBox`). |
| [ ] | `sfx_cat.mp3` | Suara kucing ramah & jelas ("Meong!"). |
| [ ] | `sfx_duck.mp3` | Suara bebek ramah & ceria ("Kwek-kwek!"). |
| [ ] | `sfx_cow.mp3` | Suara sapi hangat & jelas ("Mooo!"). |
| [ ] | `sfx_frog.mp3` | Suara katak ramah & ritmis ("Krok-krok!" / "Ribbit!"). |

### Episode 2 — Bola Warna
| Status | Nama File | Fungsi & Karakter Suara Ideal |
| :---: | :--- | :--- |
| [ ] | `sfx_ball_bounce.mp3` | Pantulan bola karet empuk saat `ColorBall` memantul. |
| [ ] | `sfx_squeak_duck.mp3` | Bunyi mencicit lembut mainan `RubberDuck` (tidak melengking tajam). |
| [ ] | `sfx_bush_rustle.mp3` | Gemerisik daun halus saat `GreenBush` bergoyang. |

### Episode 3 — Besar & Kecil
| Status | Nama File | Fungsi & Karakter Suara Ideal |
| :---: | :--- | :--- |
| [x] | `sfx_bonk_soft.mp3` | Bunyi "bonk" kayu/bantal bulat lembut saat mainan besar mentok di kotak kecil (`PlushElephant`, `BeachBall`). |
| [ ] | `sfx_toybox_open.mp3` | Bunyi kotak mainan kayu (`ToyBox`) dibuka lembut. |
| [ ] | `sfx_elephant_toot.mp3` | Suara gajah kecil lucu/lembut untuk `PlushElephant` (bukan terompet keras). |
| [ ] | `sfx_toycar_beep.mp3` | Klakson mainan lembut ("Bip-bip!") saat `ToyCar` melaju. |

*(Catatan: `RubberDuck` di Episode 3 memakai ulang `sfx_squeak_duck.mp3`, dan `BeachBall` memakai ulang `sfx_ball_bounce.mp3`.)*

### Episode 4 — Berhitung Buah
| Status | Nama File | Fungsi & Karakter Suara Ideal |
| :---: | :--- | :--- |
| [x] | `sfx_stomach_growl.mp3` | Bunyi perut lapar Bobo ("kruyuk!") versi kartun lembut & lucu di Intro. |
| [ ] | `sfx_basket_put.mp3` | Bunyi lembut buah diletakkan ke `PicnicBasket`. |
| [ ] | `sfx_count_chime_1.mp3` | Nada xylophone lembut ke-1 (Do) saat menghitung "Satu". |
| [ ] | `sfx_count_chime_2.mp3` | Nada xylophone lembut ke-2 (Re) saat menghitung "Dua". |
| [ ] | `sfx_count_chime_3.mp3` | Nada xylophone lembut ke-3 (Mi) saat menghitung "Tiga". |
| [ ] | `sfx_count_chime_4.mp3` | Nada xylophone lembut ke-4 (Fa) saat menghitung "Empat". |
| [ ] | `sfx_count_chime_5.mp3` | Nada xylophone lembut ke-5 (Sol) saat menghitung "Lima". |

### Episode 5 — Emosi
| Status | Nama File | Fungsi & Karakter Suara Ideal |
| :---: | :--- | :--- |
| [ ] | `sfx_balloon_inflate.mp3` | Bunyi lembut balon mengembang saat `Balloon` membesar. |
| [x] | `sfx_balloon_pop_soft.mp3` | Bunyi letusan balon **versi lembut/kartun** (harus halus dan tidak mengagetkan balita!). |
| [x] | `sfx_bubbles_pop.mp3` | Bunyi gelembung sabun pecah lembut ("blup-pop") untuk `SoapBubbles`. |

---

## 4. Output TTS Narator Mila (`public/audio/tts/`)

File TTS tidak perlu diunduh manual — cukup jalankan `scripts/generate-tts.ts` pada naskah JSON episode. Hasilnya akan otomatis tersimpan per folder beserta `audio-manifest.json`, misalnya:
- `public/audio/tts/test/` → hasil tes dari `scripts/test-tts.json`
- `public/audio/tts/ep1/` → dialog Episode 1 + `audio-manifest.json`
- `public/audio/tts/ep2/` → dialog Episode 2 + `audio-manifest.json`
- `public/audio/tts/ep3/` → dialog Episode 3 + `audio-manifest.json`
- `public/audio/tts/ep4/` → dialog Episode 4 + `audio-manifest.json`
- `public/audio/tts/ep5/` → dialog Episode 5 + `audio-manifest.json`
