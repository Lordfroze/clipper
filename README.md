# Yogatama Clip 9:16

**Vertical Video Clipper & Caption Studio** — Aplikasi client-side untuk memotong video, menambahkan caption, dan transkripsi otomatis ke format 9:16 (1080×1920) untuk TikTok, Reels, dan Shorts.

![Demo](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)
![Frontend](https://img.shields.io/badge/Frontend-HTML%2FJS%2FCSS-orange)
![Backend](https://img.shields.io/badge/Backend-FastAPI%2BWhisper-purple)

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|-------|-----------|
| 🎬 **Video Clipper** | Upload → Trim durasi → Smart crop 9:16 (tanpa stretching) |
| 📝 **Caption Studio** | 8 font, warna, outline, background, posisi, alignment, wrapping |
| 🛡️ **Safe Zone Overlay** | Visualisasi area aman TikTok/Reels/Shorts (hindari UI platform) |
| 🤖 **Transkripsi AI** | Speech-to-Text lokal via faster-whisper (99+ bahasa) |
| ⚡ **Export Real-time** | Render video + audio sinkron via MediaRecorder → WebM |
| 🔒 **100% Lokal** | Video tidak keluar browser, backend jalan di localhost |

---

## 🏗️ Arsitektur

```
yogatamacliper/
├── yogatama_clip_9_16.html    # Frontend (single file, no build)
└── backend/                   # FastAPI + faster-whisper
    ├── main.py                # REST API /transcribe
    ├── requirements.txt
    ├── Dockerfile
    ├── .env.example
    └── README.md
```

**Teknologi:**
- **Frontend:** HTML5, Canvas 2D API, Web Audio API, MediaRecorder, Tailwind CSS (CDN)
- **Backend:** Python 3.11+, FastAPI, faster-whisper (CTranslate2), Uvicorn
- **Model ASR:** OpenAI Whisper (tiny/base/small/medium/large-v3)

---

## 🚀 Quick Start

### Prasyarat
- **Python 3.11+** (untuk backend)
- **Browser modern** (Chrome/Edge/Firefox/Safari) dengan dukungan:
  - `MediaRecorder API`
  - `Canvas.captureStream()`
  - `Web Audio API`
  - `File API`

### 1. Clone & Setup Backend

```bash
git clone git@github.com:Lordfroze/clipper.git
cd clipper/backend

# Buat virtual environment
python3 -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows

# Install dependencies
pip install -r requirements.txt

# (Opsional) Konfigurasi model
cp .env.example .env
# Edit .env jika perlu ganti model/device
```

### 2. Jalankan Backend

```bash
# Development (auto-reload)
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Production
uvicorn main:app --host 0.0.0.0 --port 8000
```

Backend akan berjalan di: **http://localhost:8000**
- Health check: `GET /health`
- API Docs: `http://localhost:8000/docs`
- Transcribe: `POST /transcribe`

### 3. Buka Frontend

```bash
# Opsi 1: Double-click file HTML
cd ..
# Buka yogatama_clip_9_16.html di browser

# Opsi 2: Serve via HTTP (direkomendasikan untuk MediaRecorder)
cd ..
python3 -m http.server 8080
# Buka http://localhost:8080/yogatama_clip_9_16.html
```

> ⚠️ **Penting:** `MediaRecorder` butuh **HTTPS atau localhost**. Jika buka via `file://`, browser mungkin memblokir recording. Gunakan `http://localhost:8080` atau `http://localhost:8000`.

---

## 🐳 Docker (Alternative Backend)

```bash
cd backend

# Build image
docker build -t yogatama-transcribe .

# Run CPU only
docker run -d -p 8000:8000 \
  -e WHISPER_MODEL=base \
  -e WHISPER_DEVICE=cpu \
  -e WHISPER_COMPUTE_TYPE=int8 \
  yogatama-transcribe

# Run GPU (butuh NVIDIA GPU + nvidia-container-toolkit)
docker run -d --gpus all -p 8000:8000 \
  -e WHISPER_MODEL=base \
  -e WHISPER_DEVICE=cuda \
  -e WHISPER_COMPUTE_TYPE=float16 \
  yogatama-transcribe
```

---

## 📖 Panduan Penggunaan

### 1. **Tab 1: Video & Crop**
- **Upload:** Drag-drop atau klik area upload (MP4, WebM, MOV, MKV)
- **Trim:** Set waktu Mulai/Selesai (detik) atau klik "Set Saat Ini" saat play
- **Crop:** Slider 0-100% (Kiri/Tengah/Kanan) + preset cepat
- **Preview:** Tombol "Preview Clip" memutar hanya area trim

### 2. **Tab 2: Caption**
- **Teks:** Input multi-baris, tombol "Hapus Teks"
- **Font:** 8 pilihan (Inter, Poppins, Montserrat, Roboto, Bebas Neue, Anton, Arial, Impact)
- **Ukuran:** 24-120px via slider
- **Warna:** Color picker + swatch cepat (Putih/Kuning/Oranye)
- **Alignment:** Kiri / Tengah / Kanan

### 3. **Tab 3: Posisi & Gaya**
- **Outline:** Ketebalan 0-15px + warna
- **Background:** None / Solid / Semi Transparan (dengan opacity 10-95%)
- **Posisi X/Y:** Slider + preset Atas (22%), Tengah (50%), Bawah (74%)
- **Lebar Wrapping:** 40-92% lebar canvas

### 4. **Tab 4: Transkripsi** 🤖
- **Bahasa:** Auto-detect / ID / EN / ZH / JA / KO / AR / ES / FR / DE / RU / PT
- **Model:** Info model backend (tiny/base/small/medium/large-v3)
- **Opsi:** VAD Filter (hapus silence), Word Timestamps
- **Proses:** Klik "Mulai Transkripsi" → progress bar real-time
- **Hasil:**
  - **Salin** ke clipboard
  - **Gunakan sebagai Caption** → otomatis pindah ke Tab 2
  - **Unduh .txt** / **Unduh .srt** (subtitle)

### 5. **Export Video**
- Klik **"⚡ Pangkas & Unduh (9:16)"** (di sidebar atau header)
- Modal progress: render real-time 30 FPS, audio sinkron
- Output: `nama-file-clip-9x16.webm` (1080×1920, VP9/Opus, 6 Mbps)
- Tombol "Batalkan Render" tersedia

---

## ⚙️ Konfigurasi Backend (.env)

```bash
# Model Whisper (default: base)
WHISPER_MODEL=base        # tiny(39MB) | base(74MB) | small(244MB) | medium(769MB) | large-v3(1.5GB)

# Device (default: cpu)
WHISPER_DEVICE=cpu        # cpu | cuda (butuh GPU NVIDIA)

# Compute Type (default: int8)
WHISPER_COMPUTE_TYPE=int8 # int8 (CPU cepat) | float16 (GPU) | float32
```

| Model | Ukuran | Speed (CPU) | Akurasi | Rekomendasi |
|-------|--------|-------------|---------|-------------|
| `tiny` | 39 MB | ~8x realtime | Rendah | Testing cepat |
| **`base`** | **74 MB** | **~4x realtime** | **Baik** | **Default ⚖️** |
| `small` | 244 MB | ~2x realtime | Sangat baik | Produksi |
| `medium` | 769 MB | ~1x realtime | Excellent | High accuracy |
| `large-v3` | 1.5 GB | ~0.5x realtime | SOTA | Maksimal akurasi |

---

## 🔌 API Endpoints

### `GET /health`
```json
{ "status": "healthy", "model": "base" }
```

### `POST /transcribe`
**Request (multipart/form-data):**
| Field | Type | Default | Deskripsi |
|-------|------|---------|-----------|
| `file` | File | required | Video/audio (MP4, WebM, MOV, MKV, MP3, WAV, dll) |
| `language` | string | `id` | Kode bahasa (`id`, `en`, `auto`, dll) |
| `beam_size` | int | `5` | Beam size 1-10 |
| `vad_filter` | bool | `true` | Voice Activity Detection |
| `word_timestamps` | bool | `false` | Timestamp per kata |

**Response:**
```json
{
  "text": "Hasil transkripsi penuh",
  "language": "id",
  "language_probability": 0.9876,
  "duration": 15.5,
  "segments": [
    {
      "id": 0,
      "start": 0.0,
      "end": 3.2,
      "text": "Hasil transkripsi",
      "words": [
        {"word": "Hasil", "start": 0.0, "end": 0.5, "probability": 0.99}
      ]
    }
  ]
}
```

---

## 🎯 Tips & Best Practices

### Untuk Hasil Transkripsi Terbaik
1. **Gunakan model `base` atau `small`** untuk akurasi optimal
2. **Aktifkan VAD Filter** (default) untuk hapus bagian diam
3. **Bahasa eksplisit** (`id`/`en`) lebih akurat dari `auto`
4. **Audio jernih** → hasil lebih baik (hindari noise/musik background)

### Untuk Export Video
1. **Trim dulu** sebelum export (hemat waktu render)
2. **Safe Zone** hanya untuk preview — **tidak ikut terekam**
3. **Caption panjang** → atur wrapping width & font size agar muat
4. **Browser tab** jangan ditutup saat render (proses real-time)

### Mobile Usage
- Layout otomatis: Preview atas, Sidebar bawah
- Tab bar horizontal scroll (geser kiri-kanan)
- Semua kontrol touch-friendly (min 48px)

---

## 🐛 Troubleshooting

| Masalah | Solusi |
|---------|--------|
| Backend "Tidak terhubung" | Cek `uvicorn` jalan di port 8000, `curl localhost:8000/health` |
| CORS Error | Backend sudah allow `*`, pastikan akses via `http://localhost` |
| Transkripsi kosong | Video tidak punya audio / audio terlalu pelan / noise tinggi |
| Export stuck / fail | Butuh HTTPS/localhost. Buka via `http://localhost:8080` |
| Tab bar tertutup | Hard refresh (Ctrl+Shift+R), cek console error |
| Model download lambat | Pertama kali butuh download dari HF Hub (~74MB untuk base) |
| OOM / Memory error | Kurangi model ke `tiny`, gunakan `int8`, tutup tab lain |

---

## 📄 Lisensi

MIT License — Bebas digunakan untuk project pribadi & komersial.

---

## 🤝 Kontribusi

1. Fork repository
2. Buat branch fitur (`git checkout -b fitur-baru`)
3. Commit perubahan (`git commit -m 'feat: tambah fitur X'`)
4. Push ke branch (`git push origin fitur-baru`)
5. Buat Pull Request

---

## 📞 Dukungan

- **Issues:** [GitHub Issues](https://github.com/Lordfroze/clipper/issues)
- **Dokumentasi Backend:** `backend/README.md`

---

**Dibuat dengan ❤️ untuk Content Creator Indonesia**