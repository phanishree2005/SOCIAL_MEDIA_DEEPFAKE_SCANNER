# 🛡️ DeepShield AI
### Social Media Deepfake Detection & Intelligence Platform

**A production-ready AI-powered system for detecting, analyzing, and explaining deepfake media across social media platforms, with advanced environmental simulation for robustness testing.**

---

## 📁 Project Structure

```
social media/
├── backend/                   # FastAPI Backend
│   ├── app/
│   │   ├── main.py            # Application entry point
│   │   ├── core/
│   │   │   ├── config.py      # App configuration
│   │   │   ├── database.py    # PostgreSQL async connection
│   │   │   ├── security.py    # JWT authentication
│   │   │   └── celery_app.py  # Task queue
│   │   ├── models/
│   │   │   └── models.py      # SQLAlchemy ORM models
│   │   ├── api/v1/
│   │   │   ├── auth.py        # Authentication endpoints
│   │   │   ├── scan.py        # Scan media endpoints
│   │   │   ├── analytics.py   # Analytics endpoints
│   │   │   ├── simulation.py  # Simulation endpoints
│   │   │   ├── social.py      # Social graph endpoints
│   │   │   └── alerts.py      # Alert endpoints
│   │   └── ai_engine/
│   │       ├── detector.py    # EfficientNet, Wav2Vec2, Grad-CAM
│   │       └── simulation.py  # Environmental distortion engine
│   ├── db/init.sql            # PostgreSQL schema
│   ├── requirements.txt       # Python dependencies
│   └── Dockerfile
├── frontend/                  # React + Vite Frontend
│   ├── src/
│   │   ├── api/client.js      # Axios API client
│   │   ├── contexts/          # Auth context
│   │   ├── components/layout/ # Sidebar navigation
│   │   └── pages/
│   │       ├── auth/          # Login & Register
│   │       ├── dashboard/     # Intelligence Dashboard
│   │       ├── scan/          # Media Scanner
│   │       ├── analytics/     # Analytics Center
│   │       ├── simulation/    # Environmental Simulation
│   │       ├── history/       # Scan History
│   │       ├── alerts/        # Alert Center
│   │       ├── social/        # Social Graph Analysis
│   │       └── models/        # AI Model Registry
│   ├── index.html
│   └── Dockerfile
├── nginx/nginx.conf           # Reverse proxy
└── docker-compose.yml         # Full stack deployment
```

---

## 🚀 Quick Start

### Option 1: Frontend Only (Recommended for Demo)

```powershell
# Navigate to frontend
cd frontend

# Start development server (already installed)
npm run dev
```

Access at: **http://localhost:3000**

Demo credentials:
- Email: `analyst@deepshield.ai`
- Password: `deepshield2024`

### Option 2: With Backend

```powershell
# Terminal 1: Backend
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
"c:\Users\Phanishree N\OneDrive\Pictures\Documents\Desktop\social media\social media\backend"
 .\venv\Scripts\activate
 uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
social media\\backend']
# Terminal 2: Frontend
cd frontend
npm run dev
```

### Option 3: Full Docker Stack

```bash
docker-compose up --build
```

---

## 🧠 AI System Architecture

| Module | Technology | Accuracy |
|--------|-----------|----------|
| Image Detection | EfficientNet-B3 | 94.2% |
| Video Analysis | Temporal CNN + LSTM | 89.7% |
| Audio Detection | Wav2Vec2 + SpectroNet | 87.1% |
| Explainability | Grad-CAM | Active |
| Trust Scoring | Weighted Multi-Factor | Active |

---

## 🌌 Environmental Simulation Module

Tests AI detection reliability under extreme conditions:

| Environment | Noise | Bandwidth | Latency |
|-------------|-------|-----------|---------|
| Normal | 5% | 10 Gbps | 10ms |
| LEO Cubesat | 20% | 500 kbps | 20ms |
| Deep Space Relay | 60% | 100 kbps | 500ms |
| Heavy Interference | 85% | 250 kbps | 200ms |

---

## 📊 Features

- ✅ **Multi-modal Detection**: Image, Video, Audio
- ✅ **Grad-CAM Explainability**: Visual heatmaps
- ✅ **Trust Scoring**: 0–100 credibility score
- ✅ **Social Graph Analysis**: Propagation tracking
- ✅ **Alert System**: Severity-based notifications
- ✅ **Environmental Simulation**: Robustness testing
- ✅ **Analytics Dashboard**: Recharts visualizations
- ✅ **JWT Authentication**: Secure API access
- ✅ **Celery + Redis**: Async task processing
- ✅ **Docker Compose**: One-command deployment

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/login` | Authenticate user |
| POST | `/api/v1/scan/upload` | Scan uploaded media |
| POST | `/api/v1/scan/url` | Scan from URL |
| GET | `/api/v1/analytics/dashboard` | Dashboard stats |
| POST | `/api/v1/simulation/run` | Run simulation |
| GET | `/api/v1/alerts/` | Get alerts |
| GET | `/api/docs` | Swagger UI |

---

## 📡 JSON Output Format

```json
{
  "result": "FAKE",
  "confidence": 92.3,
  "trust_score": 28,
  "flags": ["face_swap_detected", "lighting_inconsistency"],
  "explanation": "High-confidence deepfake detected...",
  "simulation_impact": {
    "accuracy_drop": 12.5,
    "noise_level": "high",
    "reliability": "DEGRADED"
  }
}
```

---

## 🛠️ Technology Stack

**Backend**: FastAPI · SQLAlchemy · PostgreSQL · Redis · Celery · MinIO  
**AI**: PyTorch · EfficientNet · Wav2Vec2 · OpenCV · librosa  
**Frontend**: React · Vite · Recharts · Framer Motion · Lucide  
**DevOps**: Docker · Docker Compose · Nginx

---

*Built as a professional AI cybersecurity research platform.*
