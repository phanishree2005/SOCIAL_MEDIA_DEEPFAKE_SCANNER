"""Alerts API"""

from fastapi import APIRouter, Depends
from app.core.security import get_current_user
import uuid, random
from datetime import datetime, timedelta

router = APIRouter()


@router.get("/")
async def get_alerts(
    limit: int = 20,
    unread_only: bool = False,
    current_user: dict = Depends(get_current_user)
):
    """Get user alerts"""
    severities = ["low", "medium", "high", "critical"]
    alerts = []

    for i in range(min(limit, 15)):
        sev = random.choice(severities)
        confidence = random.uniform(70, 99)
        alerts.append({
            "id": str(uuid.uuid4()),
            "title": random.choice([
                "High Confidence Deepfake Detected",
                "Viral Fake Content Alert",
                "Critical: Political Deepfake Spreading",
                "Suspicious Account Activity",
                "Mass Propagation Event Detected",
                "Audio Deepfake Identified"
            ]),
            "message": f"Deepfake content detected with {confidence:.1f}% confidence on {random.choice(['Instagram', 'Twitter', 'YouTube'])}.",
            "severity": sev,
            "is_read": random.random() < 0.6,
            "platform": random.choice(["Instagram", "Twitter", "YouTube", "TikTok"]),
            "confidence": round(confidence, 1),
            "created_at": (datetime.utcnow() - timedelta(hours=random.randint(0, 72))).isoformat()
        })

    return {"alerts": alerts, "unread_count": sum(1 for a in alerts if not a["is_read"]), "total": 47}


@router.patch("/{alert_id}/read")
async def mark_alert_read(alert_id: str, current_user: dict = Depends(get_current_user)):
    return {"success": True, "alert_id": alert_id}


@router.delete("/{alert_id}")
async def delete_alert(alert_id: str, current_user: dict = Depends(get_current_user)):
    return {"success": True, "alert_id": alert_id}
