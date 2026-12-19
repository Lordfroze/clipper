"""
Yogatama Clip 9:16 - Transcription Backend
FastAPI + faster-whisper untuk Speech-to-Text lokal
"""
import os
import tempfile
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from faster_whisper import WhisperModel
from pydantic import BaseModel

# ==========================================
# KONFIGURASI
# ==========================================
MODEL_SIZE = os.getenv("WHISPER_MODEL", "base")  # tiny, base, small, medium, large-v3
DEVICE = os.getenv("WHISPER_DEVICE", "cpu")      # cpu, cuda
COMPUTE_TYPE = os.getenv("WHISPER_COMPUTE_TYPE", "int8")  # int8, float16, float32
MAX_FILE_SIZE = 500 * 1024 * 1024  # 500MB
ALLOWED_EXTENSIONS = {".mp4", ".webm", ".mov", ".mkv", ".mp3", ".wav", ".m4a", ".ogg", ".flac"}

# ==========================================
# MODEL LOADING (Startup)
# ==========================================
print(f"[INFO] Loading Whisper model: {MODEL_SIZE} on {DEVICE} ({COMPUTE_TYPE})...")
model = WhisperModel(MODEL_SIZE, device=DEVICE, compute_type=COMPUTE_TYPE)
print("[INFO] Model loaded successfully!")

# ==========================================
# FASTAPI APP
# ==========================================
app = FastAPI(
    title="Yogatama Clip Transcription API",
    description="Local Speech-to-Text untuk video caption",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Development: allow all. Production: ganti ke domain spesifik
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==========================================
# MODELS
# ==========================================
class TranscriptionResponse(BaseModel):
    text: str
    language: str
    language_probability: float
    duration: float
    segments: list[dict]

class ErrorResponse(BaseModel):
    detail: str

# ==========================================
# HELPERS
# ==========================================
def validate_file(file: UploadFile) -> None:
    """Validasi file upload"""
    # Check extension
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Format file tidak didukung: {ext}. Gunakan: {', '.join(ALLOWED_EXTENSIONS)}"
        )
    
    # Check content type
    if not file.content_type or not (file.content_type.startswith("video/") or file.content_type.startswith("audio/")):
        raise HTTPException(
            status_code=400,
            detail="Content-Type harus video/* atau audio/*"
        )

def format_segments(segments) -> list[dict]:
    """Convert whisper segments ke format JSON serializable"""
    return [
        {
            "id": seg.id,
            "start": round(seg.start, 2),
            "end": round(seg.end, 2),
            "text": seg.text.strip(),
            "words": [
                {"word": w.word, "start": round(w.start, 2), "end": round(w.end, 2), "probability": round(w.probability, 2)}
                for w in (seg.words or [])
            ] if seg.words else []
        }
        for seg in segments
    ]

# ==========================================
# ENDPOINTS
# ==========================================
@app.get("/")
async def root():
    return {
        "service": "Yogatama Clip Transcription API",
        "model": MODEL_SIZE,
        "device": DEVICE,
        "compute_type": COMPUTE_TYPE,
        "endpoints": {
            "transcribe": "POST /transcribe",
            "health": "GET /health"
        }
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "model": MODEL_SIZE}

@app.post("/transcribe", response_model=TranscriptionResponse)
async def transcribe(
    file: UploadFile = File(..., description="File video/audio untuk ditranskripsi"),
    language: str = Form("id", description="Kode bahasa (id, en, auto, dll). 'auto' untuk deteksi otomatis"),
    beam_size: int = Form(5, ge=1, le=10, description="Beam size untuk decoding"),
    vad_filter: bool = Form(True, description="Gunakan VAD (Voice Activity Detection)"),
    word_timestamps: bool = Form(False, description="Sertakan timestamp per kata"),
) -> TranscriptionResponse:
    """
    Transkripsi video/audio ke teks menggunakan faster-whisper.
    
    Returns:
        - text: Full transcript
        - language: Kode bahasa terdeteksi
        - language_probability: Confidence bahasa
        - duration: Durasi audio (detik)
        - segments: List segment dengan start/end/text
    """
    validate_file(file)
    
    # Save to temp file
    suffix = Path(file.filename).suffix.lower()
    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        try:
            content = await file.read()
            if len(content) > MAX_FILE_SIZE:
                raise HTTPException(status_code=413, detail=f"File terlalu besar (max {MAX_FILE_SIZE // (1024*1024)}MB)")
            tmp.write(content)
            tmp_path = tmp.name
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Gagal membaca file: {str(e)}")
    
    try:
        # Transcribe
        lang = None if language.lower() == "auto" else language
        segments, info = model.transcribe(
            tmp_path,
            language=lang,
            beam_size=beam_size,
            vad_filter=vad_filter,
            word_timestamps=word_timestamps,
        )
        
        segments_list = list(segments)
        full_text = " ".join(seg.text.strip() for seg in segments_list)
        
        return TranscriptionResponse(
            text=full_text.strip(),
            language=info.language,
            language_probability=round(info.language_probability, 4),
            duration=round(info.duration, 2),
            segments=format_segments(segments_list),
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Transkripsi gagal: {str(e)}")
    
    finally:
        # Cleanup temp file
        try:
            os.unlink(tmp_path)
        except:
            pass


# ==========================================
# ENTRYPOINT
# ==========================================
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )