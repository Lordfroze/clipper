# Yogatama Clip 9:16

Client-side vertical video clipper (9:16) with AI-powered auto-clipping pipeline. Built with **Svelte 5**, **Vite**, **TypeScript**, **Tailwind CSS v4**.

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** (recommended: 20+)
- **npm** or **pnpm**
- Modern browser with **WebGPU** support (Chrome/Edge 113+, Firefox 120+)

### Installation

```bash
# Clone repository
git clone git@github.com:Lordfroze/clipper.git
cd clipper/yogatama-clip

# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:5173 in your browser.

---

## 🏗️ Production Build

```bash
# Build for production
npm run build

# Preview production build locally
npm run preview
```

Output: `dist/` folder - deploy to any static hosting (nginx, Vercel, Netlify, Cloudflare Pages).

---

## 🐳 Docker Deployment (VPS)

### Dockerfile
```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage (nginx)
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### nginx.conf (required for SPA + WebGPU)
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /usr/share/nginx/html;
    index index.html;

    # Security headers (required for WebGPU)
    add_header Cross-Origin-Embedder-Policy require-corp;
    add_header Cross-Origin-Opener-Policy same-origin;
    add_header Cross-Origin-Resource-Policy cross-origin;

    # SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

### Deploy Commands
```bash
# Build image
docker build -t yogatama-clip .

# Run container
docker run -d \
  --name yogatama-clip \
  -p 80:80 \
  --restart unless-stopped \
  yogatama-clip
```

---

## 🔐 HTTPS Setup (Required for WebGPU)

WebGPU requires **secure context** (HTTPS or localhost). For VPS:

```bash
# Install Certbot
sudo apt update && sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

---

## 🤖 AI Features Setup

### Option 1: Groq API (Free, Recommended)
1. Get API key from https://console.groq.com
2. In app: **Tab 4 (AI Clipper)** → Select "Groq" → Enter API key
3. Model: `llama-3.1-8b-instant` (fast, Indonesian support)

### Option 2: Ollama (Local VPS - Privacy)
**Already installed on your VPS:**
```bash
# Verify Ollama is running
systemctl status ollama

# Test API
curl http://localhost:11434/api/generate -d '{"model":"qwen2.5:0.5b","prompt":"Hello","stream":false}'

# In app: Select "Ollama" → URL: http://your-vps-ip:11434 → Model: qwen2.5:0.5b
```

### Option 3: OpenRouter / OpenAI
- Similar to Groq, enter API key in AI settings panel

---

## 🎯 Features

### Core Editor
- **Video Upload**: Drag & drop MP4/WebM/MOV/MKV
- **Smart 9:16 Crop**: Auto-detect landscape/portrait, slider 0-100%
- **Precision Trimmer**: Frame-accurate with "Set Current Time" buttons
- **Caption Studio**: 8 fonts, size 24-120px, color picker, alignment
- **Outline/Stroke**: 0-15px, custom color, rounded joins
- **Background**: None / Solid / Semi-transparent (10-95% opacity)
- **Position Control**: X/Y/Width sliders + presets (Top/Center/Bottom)
- **Safe Zone Overlay**: TikTok/Reels/Shorts UI areas (preview only)

### Export
- **1080×1920 @ 30fps**, WebM/VP9+Opus, 6 Mbps
- **Real-time rendering** with progress modal
- **Synchronized audio** via Web Audio API
- **Cancel anytime** during export

### AI Pipeline (Tab 4)
```
1. Extract Audio → 2. Whisper STT → 3. LLM Analysis → 4. Suggested Clips → 5. Batch Export
```
- **Whisper Models**: Tiny (39MB, fast) / Base (148MB, accurate)
- **LLM Providers**: Groq / OpenRouter / OpenAI / Ollama / Local
- **Auto-detect viral segments**: Hook, emotional peak, actionable insight
- **Export queue**: Batch process multiple clips with progress tracking

---

## 📁 Project Structure

```
yogatama-clip/
├── public/                 # Static assets
├── src/
│   ├── lib/
│   │   ├── components/     # Svelte components
│   │   │   ├── common/     # Reusable UI (RangeSlider, ColorPicker, etc.)
│   │   │   ├── tabs/       # Feature tabs (Video, Caption, Style, AI)
│   │   │   └── *.svelte    # Layout components
│   │   ├── stores/         # Svelte 5 reactive stores
│   │   ├── utils/          # Pure functions (render, audio, format, analyze)
│   │   ├── workers/        # Web Workers (audio, transcribe, analyze, render)
│   │   └── types/          # TypeScript definitions
│   ├── App.svelte          # Root component
│   ├── app.css             # Tailwind v4 + custom styles
│   └── main.ts             # Entry point
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── todo.md                 # Development roadmap
```

---

## 🛠️ Development

```bash
# Start dev server with network access
npm run dev -- --host 0.0.0.0 --port 5173

# Type checking
npx tsc --noEmit

# Lint
npm run lint

# Format
npm run format
```

### Key Technologies
| Category | Technology |
|----------|------------|
| Framework | Svelte 5 (Runes) |
| Build | Vite 5 |
| Styling | Tailwind CSS v4 |
| Language | TypeScript (strict) |
| AI/ML | @huggingface/transformers (Whisper, LLM) |
| Audio | Web Audio API, MediaRecorder |
| Video | Canvas 2D API, OffscreenCanvas |
| Icons | Phosphor Icons |

---

## 🐛 Troubleshooting

### WebGPU Not Working
```bash
# Chrome: Enable flags
chrome://flags/#enable-webgpu
chrome://flags/#enable-unsafe-webgpu

# Check support
chrome://gpu  → Look for "WebGPU: Hardware accelerated"
```

### Ollama Connection Failed
```bash
# Check service
systemctl status ollama

# Allow external access
sudo systemctl edit ollama
# Add: Environment="OLLAMA_HOST=0.0.0.0:11434"
sudo systemctl restart ollama

# Firewall
sudo ufw allow 11434
```

### Audio Not Exporting
- Ensure browser allows autoplay (click page first)
- Check `MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')`
- Try different browser (Chrome/Edge best support)

### Out of Memory (1hr video)
- Close other tabs
- Use Whisper Tiny model
- Process in smaller segments

---

## 📝 License

MIT License - Feel free to use for personal or commercial projects.

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📞 Support

- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Roadmap**: See `todo.md` for planned features

---

*Built with ❤️ for content creators*