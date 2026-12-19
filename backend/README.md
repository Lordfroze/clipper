# Yogatama Clip Transcription Backend

Backend FastAPI + faster-whisper untuk Speech-to-Text lokal.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Linux/Mac
# venv\Scripts\activate   # Windows

pip install -r requirements.txt
```

### 2. (Opsional) Konfigurasi
```bash
cp .env.example .env
# Edit .env sesuai kebutuhan
```

### 3. Jalankan Server
```bash
# Development (auto-reload)
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Production
uvicorn main:app --host 0.0.0.0 --port 8000
```

Server jalan di: **http://localhost:8000**

- Health check: `GET /health`
- Docs Swagger: `http://localhost:8000/docs`
- Transcribe: `POST /transcribe`

---

## 🐳 Docker (Recommended untuk Produksi)

### Build Image
```bash
docker build -t yogatama-transcribe .
```

### Run CPU Only
```bash
docker run -d \
  --name yogatama-transcribe \
  -p 8000:8000 \
  -e WHISPER_MODEL=base \
  -e WHISPER_DEVICE=cpu \
  -e WHISPER_COMPUTE_TYPE=int8 \
  yogatama-transcribe
```

### Run dengan GPU (NVIDIA)
```bash
docker run -d \
  --name yogatama-transcribe \
  --gpus all \
  -p 8000:8000 \
  -e WHISPER_MODEL=base \
  -e WHISPER_DEVICE=cuda \
  -e WHISPER_COMPUTE_TYPE=float16 \
  yogatama-transcribe
```

---

## ⚙️ Konfigurasi Model

| Model | Ukuran | Kecepatan (CPU) | Akurasi | Cocok Untuk |
|-------|--------|-----------------|---------|-------------|
| `tiny` | 39 MB | ~8x realtime | Rendah | Testing, video pendek |
| `base` | 74 MB | ~4x realtime | Baik | **Default recommended** |
| `small` | 244 MB | ~2x realtime | Sangat baik | Produksi standar |
| `medium` | 769 MB | ~1x realtime | Excellent | High accuracy needed |
| `large-v3` | 1550 MB | ~0.5x realtime | State-of-the-art | Maksimal akurasi |

**Untuk CPU**: gunakan `WHISPER_COMPUTE_TYPE=int8` (4x lebih cepat, hemat RAM)
**Untuk GPU**: gunakan `WHISPER_COMPUTE_TYPE=float16`

---

## 📡 API Endpoints

### POST /transcribe
Transkripsi file video/audio.

**Request (multipart/form-data):**
| Field | Type | Required | Default | Description |
|-------|------|----------|---------|-------------|
| `file` | File | ✅ | - | Video/audio file |
| `language` | string | ❌ | `id` | Kode bahasa (`id`, `en`, `auto`, dll) |
| `beam_size` | int | ❌ | `5` | Beam size (1-10) |
| `vad_filter` | bool | ❌ | `true` | Voice Activity Detection |
| `word_timestamps` | bool | ❌ | `false` | Timestamp per kata |

**Response:**
```json
{
  "text": "Ini adalah hasil transkripsi penuh.",
  "language": "id",
  "language_probability": 0.9876,
  "duration": 15.5,
  "segments": [
    {
      "id": 0,
      "start": 0.0,
      "end": 3.2,
      "text": "Ini adalah hasil transkripsi",
      "words": [
        {"word": "Ini", "start": 0.0, "end": 0.3, "probability": 0.99},
        {"word": "adalah", "start": 0.3, "end": 0.7, "probability": 0.98}
      ]
    }
  ]
}
```

---

## 🔗 Integrasi ke Frontend (HTML)

Di file `yogatama_clip_9_16.html`, tambahkan:

```javascript
// Konfigurasi backend URL
const TRANSCRIBE_API = 'http://localhost:8000/transcribe';

async function transcribeVideo(videoFile) {
  const formData = new FormData();
  formData.append('file', videoFile);
  formData.append('language', 'id'); // atau 'auto'
  formData.append('vad_filter', 'true');
  
  try {
    const res = await fetch(TRANSCRIBE_API, {
      method: 'POST',
      body: formData
    });
    
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Transkripsi gagal');
    }
    
    const data = await res.json();
    return data; // { text, segments, language, duration }
  } catch (err) {
    console.error('Transcription error:', err);
    throw err;
  }
}

// Usage: panggil saat user klik tombol "Transkripsi"
const transcript = await transcribeVideo(selectedVideoFile);
// Masukkan ke caption: state.captionText = transcript.text;
```

---

## 🛠️ Troubleshooting

### Model download lambat / gagal
```bash
# Pre-download model ke cache
python -c "from faster_whisper import WhisperModel; WhisperModel('base', device='cpu', compute_type='int8')"
```

### Error "libcudart.so not found" (GPU)
- Install NVIDIA Container Toolkit: `https://docs.nvidia.com/datacenter/cloud-native/container-toolkit/install-guide.html`
- Pastikan `docker run --gpus all` digunakan

### Out of Memory (OOM)
- Kurangi model: `WHISPER_MODEL=tiny` atau `base`
- Gunakan `WHISPER_COMPUTE_TYPE=int8`
- Kurangi `beam_size` ke 1-3

### CORS Error dari browser
- Backend sudah allow `allow_origins=["*"]` untuk development
- Production: ganti ke domain spesifik di `main.py`

---

## 📝 Lisensi
MIT License - Bebas digunakan untuk project pribadi & komersial.