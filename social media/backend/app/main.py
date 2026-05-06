"""
DeepShield AI - Simplified FastAPI Backend
Works without PostgreSQL/Redis for local development demo
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

# Import routers
from app.api.v1 import auth, scan, analytics, simulation, social, alerts


app = FastAPI(
    title="DeepShield AI API",
    description="Social Media Deepfake Detection & Intelligence System",
    version="2.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# API Routes
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(scan.router, prefix="/api/v1/scan", tags=["Scan"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics"])
app.include_router(simulation.router, prefix="/api/v1/simulation", tags=["Simulation"])
app.include_router(social.router, prefix="/api/v1/social", tags=["Social Analysis"])
app.include_router(alerts.router, prefix="/api/v1/alerts", tags=["Alerts"])


@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "DeepShield AI",
        "version": "2.0.0",
        "environment": "development"
    }


@app.get("/")
async def root():
    return {"message": "DeepShield AI - Deepfake Detection System", "docs": "/api/docs"}
