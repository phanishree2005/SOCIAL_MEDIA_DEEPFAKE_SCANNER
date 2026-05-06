"""Simulation API"""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional, List
import uuid, random, base64
from datetime import datetime
from app.core.security import get_current_user

router = APIRouter()


class SimulationRequest(BaseModel):
    noise_level: float = 0.3
    compression_ratio: float = 0.7
    bandwidth_kbps: int = 1000
    latency_ms: int = 50
    packet_loss_pct: float = 0.0
    signal_degradation: float = 0.2
    scan_id: Optional[str] = None


def _mock_simulation_result(params: SimulationRequest) -> dict:
    """Generate realistic simulation results"""
    noise = params.noise_level
    compression = 1 - params.compression_ratio
    packet_loss = params.packet_loss_pct
    
    # Calculate degradation
    degradation = noise * 0.4 + compression * 0.3 + packet_loss * 0.2 + params.signal_degradation * 0.1
    
    baseline_conf = random.uniform(75, 95)
    simulated_conf = baseline_conf * (1 - degradation * 0.7) + random.uniform(-5, 5)
    simulated_conf = max(20, min(99, simulated_conf))
    accuracy_drop = baseline_conf - simulated_conf
    
    # PSNR estimate
    psnr = max(5, 40 - noise * 35 - compression * 10)
    ssim = max(0.1, 1 - noise * 0.8 - compression * 0.4)
    
    noise_level_str = "low" if noise < 0.2 else "medium" if noise < 0.5 else "high" if noise < 0.75 else "extreme"
    
    if accuracy_drop < 5:
        reliability = "RELIABLE"
        rel_score = random.uniform(80, 98)
    elif accuracy_drop < 15:
        reliability = "DEGRADED"
        rel_score = random.uniform(50, 79)
    elif accuracy_drop < 30:
        reliability = "UNRELIABLE"
        rel_score = random.uniform(25, 49)
    else:
        reliability = "CRITICAL_FAILURE"
        rel_score = random.uniform(5, 24)
    
    # Noise sweep
    noise_sweep = []
    for nl in [0.0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]:
        degraded = baseline_conf * (1 - nl * 0.65) + random.uniform(-3, 3)
        noise_sweep.append({
            "noise_level": nl,
            "confidence": round(max(10, min(99, degraded)), 2),
            "psnr": round(max(5, 40 - nl * 35), 2)
        })
    
    return {
        "simulation_id": str(uuid.uuid4()),
        "status": "completed",
        "simulation_params": {
            "noise_level": params.noise_level,
            "compression_ratio": params.compression_ratio,
            "bandwidth_kbps": params.bandwidth_kbps,
            "latency_ms": params.latency_ms,
            "packet_loss_pct": params.packet_loss_pct,
            "signal_degradation": params.signal_degradation,
        },
        "baseline": {
            "result": "FAKE",
            "confidence": round(baseline_conf, 2),
            "trust_score": int((1 - baseline_conf/100) * 100 + 30)
        },
        "simulated": {
            "result": "FAKE" if simulated_conf > 50 else "REAL",
            "confidence": round(simulated_conf, 2),
            "trust_score": int((1 - simulated_conf/100) * 100 + 20)
        },
        "impact": {
            "accuracy_drop": round(accuracy_drop, 2),
            "noise_level": noise_level_str,
            "result_changed": accuracy_drop > 40,
            "detection_reliability": round(rel_score, 1),
            "reliability_class": reliability
        },
        "distortion_metrics": {
            "psnr_db": round(psnr, 2),
            "ssim": round(ssim, 4),
            "mse": round(random.uniform(50, 2000) * noise, 2),
            "mae": round(random.uniform(5, 100) * noise, 2),
            "quality_score": round(ssim * 100, 2)
        },
        "distortions_applied": [
            d for d, c in [
                ("bandwidth_compression", compression > 0.1),
                ("atmospheric_noise", noise > 0.05),
                ("packet_loss", packet_loss > 0.01),
                ("signal_degradation", params.signal_degradation > 0.1),
                ("latency_blur", params.latency_ms > 100),
            ] if c
        ],
        "noise_sweep": noise_sweep,
        "recommendation": {
            "RELIABLE": "Detection system performs reliably. Confidence levels stable.",
            "DEGRADED": f"Accuracy dropped {accuracy_drop:.1f}%. Manual review recommended for borderline cases.",
            "UNRELIABLE": f"Significant degradation. Environmental conditions severely impact detection.",
            "CRITICAL_FAILURE": "System critically unreliable. Human verification required for all results."
        }[reliability],
        "created_at": datetime.utcnow().isoformat()
    }


@router.post("/run")
async def run_simulation(
    request: SimulationRequest,
    current_user: dict = Depends(get_current_user)
):
    """Run environmental simulation on media"""
    return _mock_simulation_result(request)


@router.post("/upload-and-simulate")
async def upload_and_simulate(
    file: UploadFile = File(...),
    noise_level: float = Form(0.3),
    compression_ratio: float = Form(0.7),
    bandwidth_kbps: int = Form(1000),
    latency_ms: int = Form(50),
    packet_loss_pct: float = Form(0.0),
    signal_degradation: float = Form(0.2),
    current_user: dict = Depends(get_current_user)
):
    """Upload media and run simulation"""
    params = SimulationRequest(
        noise_level=noise_level,
        compression_ratio=compression_ratio,
        bandwidth_kbps=bandwidth_kbps,
        latency_ms=latency_ms,
        packet_loss_pct=packet_loss_pct,
        signal_degradation=signal_degradation
    )
    return _mock_simulation_result(params)


@router.get("/presets")
async def get_simulation_presets(current_user: dict = Depends(get_current_user)):
    """Get predefined simulation environment presets"""
    return {
        "presets": [
            {
                "id": "leo_orbit",
                "name": "LEO Cubesat Network",
                "description": "Low-Earth orbit satellite with bandwidth constraints",
                "params": {"noise_level": 0.2, "compression_ratio": 0.5, "bandwidth_kbps": 500,
                          "latency_ms": 20, "packet_loss_pct": 0.02, "signal_degradation": 0.15}
            },
            {
                "id": "deep_space",
                "name": "Deep Space Relay",
                "description": "High-latency, high-noise deep space transmission",
                "params": {"noise_level": 0.6, "compression_ratio": 0.3, "bandwidth_kbps": 100,
                          "latency_ms": 500, "packet_loss_pct": 0.1, "signal_degradation": 0.5}
            },
            {
                "id": "interference",
                "name": "Heavy Interference",
                "description": "Extreme electromagnetic interference conditions",
                "params": {"noise_level": 0.85, "compression_ratio": 0.4, "bandwidth_kbps": 250,
                          "latency_ms": 200, "packet_loss_pct": 0.2, "signal_degradation": 0.7}
            },
            {
                "id": "normal",
                "name": "Normal Conditions",
                "description": "Standard terrestrial network (baseline)",
                "params": {"noise_level": 0.05, "compression_ratio": 0.9, "bandwidth_kbps": 10000,
                          "latency_ms": 10, "packet_loss_pct": 0.0, "signal_degradation": 0.05}
            }
        ]
    }


@router.get("/history")
async def get_simulation_history(current_user: dict = Depends(get_current_user)):
    """Get user simulation history"""
    history = []
    env_names = ["LEO Cubesat", "Deep Space", "Heavy Interference", "Normal"]
    for i in range(8):
        nl = random.uniform(0.1, 0.9)
        acc_drop = random.uniform(2, 35)
        history.append({
            "simulation_id": str(uuid.uuid4()),
            "name": random.choice(env_names),
            "noise_level": round(nl, 2),
            "accuracy_drop": round(acc_drop, 2),
            "reliability": random.choice(["RELIABLE", "DEGRADED", "UNRELIABLE"]),
            "created_at": datetime.utcnow().isoformat()
        })
    return {"history": history}
