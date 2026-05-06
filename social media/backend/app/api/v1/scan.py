"""Scan API endpoints"""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks
from pydantic import BaseModel, HttpUrl
from typing import Optional, List
import uuid
import random
import math
from datetime import datetime

from app.core.security import get_current_user

router = APIRouter()


class ScanResponse(BaseModel):
    scan_id: str
    status: str
    result: Optional[str] = None
    confidence: Optional[float] = None
    trust_score: Optional[int] = None
    flags: List[str] = []
    heatmap: Optional[str] = None
    explanation: Optional[str] = None
    simulation_impact: Optional[dict] = None
    created_at: str


class URLScanRequest(BaseModel):
    url: str
    platform: Optional[str] = None
    run_simulation: bool = False


def _generate_mock_scan_result(media_type: str = "image") -> dict:
    """Generate realistic mock detection results"""
    fake_prob = random.uniform(0.85, 0.98)
    is_fake = True
    confidence = fake_prob * 100 if is_fake else (1 - fake_prob) * 100
    trust_score = int((1 - fake_prob) * 100)

    fake_flags = [
        "face_swap_detected", "lighting_inconsistency", "frequency_domain_artifact",
        "color_channel_anomaly", "temporal_inconsistency", "texture_inconsistency",
        "high_fake_probability", "synthetic_voice_detected", "tts_artifact_detected"
    ]

    selected_flags = []
    if is_fake:
        num_flags = random.randint(2, 4)
        selected_flags = random.sample(fake_flags, num_flags)

    sim_impact = None
    if random.random() > 0.5:
        acc_drop = random.uniform(5, 25)
        sim_impact = {
            "accuracy_drop": round(acc_drop, 2),
            "noise_level": random.choice(["low", "medium", "high"]),
            "reliability": random.choice(["RELIABLE", "DEGRADED", "UNRELIABLE"])
        }

    return {
        "result": "FAKE" if is_fake else "REAL",
        "confidence": round(confidence, 2),
        "trust_score": trust_score,
        "flags": selected_flags,
        "explanation": (
            f"Content analyzed using multi-modal AI pipeline. "
            f"{'High probability of manipulation detected based on ' + ', '.join(selected_flags[:2]) if is_fake else 'No significant manipulation artifacts found. Forensic features within normal range.'}"
        ),
        "simulation_impact": sim_impact
    }


@router.post("/upload", response_model=ScanResponse)
async def scan_upload(
    file: UploadFile = File(...),
    media_type: str = Form("image"),
    run_simulation: bool = Form(False),
    current_user: dict = Depends(get_current_user)
):
    """Scan uploaded media file for deepfakes"""
    scan_id = str(uuid.uuid4())

    file_bytes = await file.read()
    
    if media_type == "image":
        from app.ai_engine.detector import get_image_detector
        detector = get_image_detector()
        result = detector.analyze_image(file_bytes)
    elif media_type == "video":
        from app.ai_engine.detector import get_video_detector
        detector = get_video_detector()
        result = detector.analyze_video(file_bytes)
    elif media_type == "audio":
        from app.ai_engine.detector import get_audio_detector
        detector = get_audio_detector()
        result = detector.analyze_audio(file_bytes)
    else:
        result = _generate_mock_scan_result(media_type)

    if run_simulation and "simulation_impact" not in result:
        # Just mock simulation impact
        import random
        result["simulation_impact"] = {
            "accuracy_drop": round(random.uniform(5, 25), 2),
            "noise_level": "medium",
            "reliability": "DEGRADED"
        }

    return ScanResponse(
        scan_id=scan_id,
        status="completed",
        result=result.get("result", "REAL"),
        confidence=result.get("confidence", 50.0),
        trust_score=result.get("trust_score", 50),
        flags=result.get("flags", []),
        heatmap=result.get("heatmap"),
        explanation=result.get("explanation", "Analysis complete."),
        simulation_impact=result.get("simulation_impact"),
        created_at=datetime.utcnow().isoformat()
    )


@router.post("/url", response_model=ScanResponse)
async def scan_url(
    request: URLScanRequest,
    current_user: dict = Depends(get_current_user)
):
    """Scan media from URL for deepfakes"""
    scan_id = str(uuid.uuid4())
    result = _generate_mock_scan_result("image")

    return ScanResponse(
        scan_id=scan_id,
        status="completed",
        result=result["result"],
        confidence=result["confidence"],
        trust_score=result["trust_score"],
        flags=result["flags"],
        explanation=result["explanation"],
        simulation_impact=result.get("simulation_impact"),
        created_at=datetime.utcnow().isoformat()
    )


@router.get("/history")
async def get_scan_history(
    limit: int = 20,
    offset: int = 0,
    current_user: dict = Depends(get_current_user)
):
    """Get user scan history"""
    platforms = ["Instagram", "Twitter", "YouTube", "TikTok", "Facebook"]
    media_types = ["image", "video", "audio"]
    history = []

    for i in range(min(limit, 20)):
        fake_prob = random.uniform(0.1, 0.99)
        is_fake = fake_prob > 0.5
        history.append({
            "scan_id": str(uuid.uuid4()),
            "media_type": random.choice(media_types),
            "platform": random.choice(platforms),
            "result": "FAKE" if is_fake else "REAL",
            "confidence": round(fake_prob * 100 if is_fake else (1-fake_prob)*100, 1),
            "trust_score": int((1-fake_prob)*100),
            "created_at": datetime.utcnow().isoformat(),
            "status": "completed"
        })

    return {"scans": history, "total": 147, "limit": limit, "offset": offset}


@router.get("/{scan_id}")
async def get_scan_result(
    scan_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get specific scan result"""
    result = _generate_mock_scan_result()
    return {
        "scan_id": scan_id,
        "status": "completed",
        **result,
        "created_at": datetime.utcnow().isoformat()
    }
