"""Analytics API"""

from fastapi import APIRouter, Depends
from app.core.security import get_current_user
import random
from datetime import datetime, timedelta

router = APIRouter()


def _generate_time_series(days: int = 30) -> list:
    base = datetime.utcnow()
    return [
        {
            "date": (base - timedelta(days=days-i)).strftime("%Y-%m-%d"),
            "scans": random.randint(5, 50),
            "fake_detected": random.randint(1, 25),
            "real": random.randint(3, 30)
        }
        for i in range(days)
    ]


@router.get("/dashboard")
async def get_dashboard_stats(current_user: dict = Depends(get_current_user)):
    """Get overall dashboard statistics"""
    return {
        "total_scans": 1247,
        "fake_detected": 389,
        "real_verified": 858,
        "active_alerts": 12,
        "avg_confidence": 87.3,
        "detection_rate": 91.2,
        "platforms": {
            "Instagram": {"scans": 412, "fake": 134},
            "Twitter": {"scans": 387, "fake": 121},
            "YouTube": {"scans": 285, "fake": 89},
            "TikTok": {"scans": 163, "fake": 45}
        },
        "recent_trend": _generate_time_series(7),
        "model_accuracy": {
            "image": 94.2,
            "video": 89.7,
            "audio": 87.1
        }
    }


@router.get("/time-series")
async def get_time_series(
    days: int = 30,
    current_user: dict = Depends(get_current_user)
):
    """Get detection time series data"""
    return {"data": _generate_time_series(days), "period_days": days}


@router.get("/platform-breakdown")
async def get_platform_breakdown(current_user: dict = Depends(get_current_user)):
    """Platform-wise detection breakdown"""
    platforms = [
        {"platform": "Instagram", "total": 412, "fake": 134, "fake_rate": 32.5, "color": "#E1306C"},
        {"platform": "Twitter/X", "total": 387, "fake": 121, "fake_rate": 31.3, "color": "#1DA1F2"},
        {"platform": "YouTube", "total": 285, "fake": 89, "fake_rate": 31.2, "color": "#FF0000"},
        {"platform": "TikTok", "total": 163, "fake": 45, "fake_rate": 27.6, "color": "#69C9D0"},
        {"platform": "Facebook", "total": 98, "fake": 30, "fake_rate": 30.6, "color": "#4267B2"},
    ]
    return {"platforms": platforms}


@router.get("/threat-map")
async def get_threat_map(current_user: dict = Depends(get_current_user)):
    """Global threat distribution data"""
    regions = [
        {"country": "United States", "scans": 312, "fake_rate": 28.5, "lat": 37.09, "lng": -95.71},
        {"country": "India", "scans": 187, "fake_rate": 35.2, "lat": 20.59, "lng": 78.96},
        {"country": "Brazil", "scans": 143, "fake_rate": 31.0, "lat": -14.24, "lng": -51.93},
        {"country": "Germany", "scans": 98, "fake_rate": 22.4, "lat": 51.17, "lng": 10.45},
        {"country": "United Kingdom", "scans": 87, "fake_rate": 24.1, "lat": 55.38, "lng": -3.44},
        {"country": "China", "scans": 156, "fake_rate": 41.0, "lat": 35.86, "lng": 104.20},
        {"country": "Russia", "scans": 134, "fake_rate": 44.8, "lat": 61.52, "lng": 105.32},
    ]
    return {"regions": regions}


@router.get("/model-performance")
async def get_model_performance(current_user: dict = Depends(get_current_user)):
    """Model performance metrics"""
    return {
        "image_model": {
            "accuracy": 94.2, "precision": 93.8, "recall": 95.1, "f1": 94.4,
            "auc_roc": 0.978, "architecture": "EfficientNet-B3"
        },
        "video_model": {
            "accuracy": 89.7, "precision": 88.9, "recall": 91.2, "f1": 90.0,
            "auc_roc": 0.951, "architecture": "Temporal CNN"
        },
        "audio_model": {
            "accuracy": 87.1, "precision": 86.3, "recall": 88.9, "f1": 87.6,
            "auc_roc": 0.932, "architecture": "Wav2Vec2 + Spectrogram CNN"
        }
    }
