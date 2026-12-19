# Yogatama Clip Transcription Backend - Docker
# Build: docker build -t yogatama-transcribe .
# Run CPU: docker run -p 8000:8000 yogatama-transcribe
# Run GPU: docker run --gpus all -p 8000:8000 yogatama-transcribe

FROM python:3.11-slim

# Install system dependencies untuk faster-whisper & audio processing
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libsndfile1 \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY main.py .
COPY .env.example .env

# Expose port
EXPOSE 8000

# Environment variables (bisa di-override saat docker run)
ENV WHISPER_MODEL=base \
    WHISPER_DEVICE=cpu \
    WHISPER_COMPUTE_TYPE=int8 \
    HOST=0.0.0.0 \
    PORT=8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# Run server
CMD ["python", "main.py"]