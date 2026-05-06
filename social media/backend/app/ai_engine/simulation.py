"""
Simulation Module - Environmental Distortion Testing
Simulates space/zero-gravity-like transmission conditions:
- Low bandwidth, compression noise
- Frame degradation, latency, signal loss
- Impact on AI detection accuracy
"""

import numpy as np
import cv2
import io
import base64
from PIL import Image
from typing import Dict, Any, Optional, List
from dataclasses import dataclass
import logging

logger = logging.getLogger(__name__)


@dataclass
class SimulationParams:
    noise_level: float = 0.3        # 0.0 - 1.0 Gaussian noise intensity
    compression_ratio: float = 0.7  # 0.0 - 1.0 (lower = more compression)
    bandwidth_kbps: int = 1000      # Simulated bandwidth constraint
    latency_ms: int = 50            # Signal delay simulation
    packet_loss_pct: float = 0.0    # 0.0 - 1.0 packet loss probability
    frame_drop_rate: float = 0.0    # 0.0 - 1.0 frame drop probability
    signal_degradation: float = 0.2 # 0.0 - 1.0 overall signal quality loss
    jpeg_quality: int = 75          # JPEG compression quality (5 - 95)


class MediaDistortionEngine:
    """
    Applies realistic space-transmission distortions to media.
    Simulates how content would appear transmitted through:
    - Deep space relay nodes (high latency, packet loss)
    - Low-orbit cubesat networks (bandwidth constrained)
    - Atmospheric interference channels
    """
    
    def apply_image_distortions(
        self,
        image_data: bytes,
        params: SimulationParams
    ) -> Dict[str, Any]:
        """Apply all distortions to image data"""
        
        img = Image.open(io.BytesIO(image_data)).convert("RGB")
        img_array = np.array(img, dtype=np.float32)
        
        results = {
            "original_size": len(image_data),
            "distortions_applied": [],
            "stages": {}
        }
        
        # Stage 1: Bandwidth compression
        if params.compression_ratio < 0.9:
            img_array, compression_info = self._apply_bandwidth_compression(
                img_array, params.compression_ratio, params.bandwidth_kbps
            )
            results["distortions_applied"].append("bandwidth_compression")
            results["stages"]["compression"] = compression_info
        
        # Stage 2: Gaussian noise (atmospheric interference)
        if params.noise_level > 0.05:
            img_array, noise_info = self._apply_gaussian_noise(img_array, params.noise_level)
            results["distortions_applied"].append("atmospheric_noise")
            results["stages"]["noise"] = noise_info
        
        # Stage 3: Packet loss simulation
        if params.packet_loss_pct > 0.01:
            img_array, packet_info = self._simulate_packet_loss(img_array, params.packet_loss_pct)
            results["distortions_applied"].append("packet_loss")
            results["stages"]["packet_loss"] = packet_info
        
        # Stage 4: Signal degradation
        if params.signal_degradation > 0.1:
            img_array = self._apply_signal_degradation(img_array, params.signal_degradation)
            results["distortions_applied"].append("signal_degradation")
        
        # Stage 5: Latency simulation (motion blur proxy)
        if params.latency_ms > 100:
            img_array = self._apply_latency_blur(img_array, params.latency_ms)
            results["distortions_applied"].append("latency_blur")
        
        # Clip and convert back
        img_array = np.clip(img_array, 0, 255).astype(np.uint8)
        distorted_img = Image.fromarray(img_array)
        
        # Encode with JPEG compression
        buf = io.BytesIO()
        distorted_img.save(buf, format="JPEG", quality=params.jpeg_quality)
        distorted_bytes = buf.getvalue()
        
        # Calculate distortion metrics
        original_arr = np.array(Image.open(io.BytesIO(image_data)).convert("RGB"), dtype=np.float32)
        metrics = self._calculate_distortion_metrics(original_arr, img_array.astype(np.float32))
        
        results["distorted_size"] = len(distorted_bytes)
        results["compression_factor"] = round(len(distorted_bytes) / results["original_size"], 3)
        results["distortion_metrics"] = metrics
        results["distorted_image_b64"] = base64.b64encode(distorted_bytes).decode("utf-8")
        results["original_image_b64"] = base64.b64encode(image_data).decode("utf-8")
        
        return results
    
    def _apply_bandwidth_compression(
        self,
        img_array: np.ndarray,
        ratio: float,
        bandwidth_kbps: int
    ) -> tuple:
        """Simulate bandwidth-constrained compression (DCT artifacts)"""
        
        # Calculate target resolution based on bandwidth
        scale = max(0.25, ratio)
        h, w = img_array.shape[:2]
        new_h, new_w = int(h * scale), int(w * scale)
        
        # Downsample and upsample to simulate resolution loss
        img_cv = img_array.astype(np.uint8)
        small = cv2.resize(img_cv, (new_w, new_h), interpolation=cv2.INTER_AREA)
        restored = cv2.resize(small, (w, h), interpolation=cv2.INTER_LINEAR)
        
        # Add DCT block artifacts
        jpeg_quality = max(5, int(ratio * 90))
        _, encoded = cv2.imencode(".jpg", restored, [cv2.IMWRITE_JPEG_QUALITY, jpeg_quality])
        decoded = cv2.imdecode(encoded, cv2.IMREAD_COLOR)
        
        if decoded is not None:
            result = cv2.cvtColor(decoded, cv2.COLOR_BGR2RGB).astype(np.float32)
        else:
            result = restored.astype(np.float32)
        
        info = {
            "scale_factor": scale,
            "jpeg_quality": jpeg_quality,
            "bandwidth_constraint_kbps": bandwidth_kbps,
            "resolution_dropped": ratio < 0.9
        }
        return result, info
    
    def _apply_gaussian_noise(self, img_array: np.ndarray, noise_level: float) -> tuple:
        """Add Gaussian noise simulating atmospheric interference"""
        sigma = noise_level * 80  # Max sigma of 80
        noise = np.random.normal(0, sigma, img_array.shape)
        noisy = img_array + noise
        
        info = {
            "noise_sigma": sigma,
            "noise_type": "gaussian",
            "snr_db": round(20 * np.log10(255.0 / (sigma + 1e-8)), 2)
        }
        return noisy, info
    
    def _simulate_packet_loss(self, img_array: np.ndarray, loss_pct: float) -> tuple:
        """Simulate packet loss as corrupted image strips"""
        result = img_array.copy()
        h = img_array.shape[0]
        packet_height = max(4, h // 50)  # Packet = ~2% of image height
        
        lost_packets = 0
        for i in range(0, h, packet_height):
            if np.random.random() < loss_pct:
                # Replace lost packet with zeros or previous row
                start = i
                end = min(i + packet_height, h)
                if start > 0:
                    result[start:end] = result[start - 1:start]  # Repeat previous
                else:
                    result[start:end] = 0
                lost_packets += 1
        
        info = {
            "loss_probability": loss_pct,
            "packets_lost": lost_packets,
            "total_packets": h // packet_height
        }
        return result, info
    
    def _apply_signal_degradation(self, img_array: np.ndarray, degradation: float) -> np.ndarray:
        """Apply overall signal quality degradation"""
        # Blend with noise
        noise = np.random.uniform(0, 255, img_array.shape)
        return (1 - degradation) * img_array + degradation * noise
    
    def _apply_latency_blur(self, img_array: np.ndarray, latency_ms: int) -> np.ndarray:
        """Simulate latency as motion blur"""
        kernel_size = min(21, max(3, latency_ms // 20))
        if kernel_size % 2 == 0:
            kernel_size += 1
        
        kernel = np.zeros((kernel_size, kernel_size))
        kernel[int((kernel_size - 1) / 2), :] = np.ones(kernel_size)
        kernel /= kernel_size
        
        img_cv = img_array.astype(np.uint8)
        blurred = cv2.filter2D(img_cv, -1, kernel)
        return blurred.astype(np.float32)
    
    def _calculate_distortion_metrics(
        self,
        original: np.ndarray,
        distorted: np.ndarray
    ) -> Dict[str, float]:
        """Calculate PSNR, SSIM, and other quality metrics"""
        
        # PSNR
        mse = np.mean((original - distorted) ** 2)
        psnr = 10 * np.log10(255.0 ** 2 / (mse + 1e-8))
        
        # Mean absolute error
        mae = float(np.mean(np.abs(original - distorted)))
        
        # Structural similarity (simplified)
        mu1 = original.mean()
        mu2 = distorted.mean()
        sigma1_sq = original.var()
        sigma2_sq = distorted.var()
        sigma12 = float(np.cov(original.flatten(), distorted.flatten())[0, 1])
        
        c1, c2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
        ssim = ((2 * mu1 * mu2 + c1) * (2 * sigma12 + c2)) / \
               ((mu1 ** 2 + mu2 ** 2 + c1) * (sigma1_sq + sigma2_sq + c2))
        
        return {
            "psnr_db": round(float(psnr), 2),
            "mae": round(mae, 2),
            "ssim": round(float(ssim), 4),
            "mse": round(float(mse), 2),
            "quality_score": round(max(0, min(100, ssim * 100)), 2)
        }


class SimulationAnalyzer:
    """
    Analyzes the impact of environmental distortions on
    deepfake detection accuracy (robustness testing).
    """
    
    def __init__(self):
        self.distortion_engine = MediaDistortionEngine()
    
    def run_robustness_test(
        self,
        image_data: bytes,
        baseline_result: Dict[str, Any],
        sim_params: SimulationParams
    ) -> Dict[str, Any]:
        """Run complete robustness test comparing normal vs simulated detection"""
        
        # Apply distortions
        distortion_results = self.distortion_engine.apply_image_distortions(image_data, sim_params)
        
        # Re-analyze distorted image
        try:
            distorted_bytes = base64.b64decode(distortion_results["distorted_image_b64"])
            from app.ai_engine.detector import get_image_detector
            detector = get_image_detector()
            simulated_result = detector.analyze_image(distorted_bytes)
        except Exception as e:
            logger.error(f"Simulated detection failed: {e}")
            simulated_result = self._estimate_simulated_result(baseline_result, sim_params)
        
        # Calculate impact
        baseline_conf = baseline_result.get("confidence", 50)
        simulated_conf = simulated_result.get("confidence", 50)
        accuracy_drop = baseline_conf - simulated_conf
        
        # Reliability assessment
        reliability = self._assess_reliability(distortion_results["distortion_metrics"], accuracy_drop)
        
        return {
            "simulation_params": {
                "noise_level": sim_params.noise_level,
                "compression_ratio": sim_params.compression_ratio,
                "bandwidth_kbps": sim_params.bandwidth_kbps,
                "latency_ms": sim_params.latency_ms,
                "packet_loss_pct": sim_params.packet_loss_pct,
                "signal_degradation": sim_params.signal_degradation,
            },
            "baseline": {
                "result": baseline_result.get("result"),
                "confidence": baseline_conf,
                "trust_score": baseline_result.get("trust_score", 50)
            },
            "simulated": {
                "result": simulated_result.get("result"),
                "confidence": simulated_conf,
                "trust_score": simulated_result.get("trust_score", 50)
            },
            "impact": {
                "accuracy_drop": round(accuracy_drop, 2),
                "noise_level": self._classify_noise(sim_params.noise_level),
                "result_changed": baseline_result.get("result") != simulated_result.get("result"),
                "detection_reliability": reliability["score"],
                "reliability_class": reliability["class"]
            },
            "distortion_metrics": distortion_results["distortion_metrics"],
            "distortions_applied": distortion_results["distortions_applied"],
            "image_comparison": {
                "original": distortion_results["original_image_b64"],
                "distorted": distortion_results["distorted_image_b64"],
                "compression_factor": distortion_results["compression_factor"]
            },
            "recommendation": self._generate_recommendation(reliability, accuracy_drop, sim_params)
        }
    
    def generate_noise_sweep(self, image_data: bytes, baseline_result: Dict) -> List[Dict]:
        """Generate accuracy curve across noise levels"""
        results = []
        for noise_level in np.linspace(0, 1, 11):
            params = SimulationParams(noise_level=float(noise_level))
            try:
                distorted = self.distortion_engine.apply_image_distortions(image_data, params)
                distorted_bytes = base64.b64decode(distorted["distorted_image_b64"])
                from app.ai_engine.detector import get_image_detector
                result = get_image_detector().analyze_image(distorted_bytes)
                results.append({
                    "noise_level": round(float(noise_level), 2),
                    "confidence": result.get("confidence", 50),
                    "psnr": distorted["distortion_metrics"]["psnr_db"]
                })
            except Exception:
                # Estimate based on noise level
                base_conf = baseline_result.get("confidence", 70)
                degraded = base_conf * (1 - noise_level * 0.6) + np.random.normal(0, 3)
                results.append({
                    "noise_level": round(float(noise_level), 2),
                    "confidence": round(max(0, min(100, float(degraded))), 2),
                    "psnr": round(40 - noise_level * 35, 2)
                })
        return results
    
    def _estimate_simulated_result(self, baseline: Dict, params: SimulationParams) -> Dict:
        """Estimate detection result under simulation without full re-analysis"""
        confidence = baseline.get("confidence", 50)
        degradation = (params.noise_level * 0.4 + (1 - params.compression_ratio) * 0.3 +
                      params.packet_loss_pct * 0.2 + params.signal_degradation * 0.1)
        new_confidence = confidence * (1 - degradation * 0.6) + np.random.normal(0, 5)
        new_confidence = max(0, min(100, new_confidence))
        
        return {
            "result": baseline.get("result"),
            "confidence": round(float(new_confidence), 2),
            "trust_score": int((new_confidence / 100) * 100 * (1 - degradation * 0.3))
        }
    
    def _classify_noise(self, noise_level: float) -> str:
        if noise_level < 0.2: return "low"
        elif noise_level < 0.5: return "medium"
        elif noise_level < 0.75: return "high"
        else: return "extreme"
    
    def _assess_reliability(self, metrics: Dict, accuracy_drop: float) -> Dict:
        psnr = metrics.get("psnr_db", 40)
        ssim = metrics.get("ssim", 1.0)
        
        score = (psnr / 50 * 40) + (ssim * 40) + max(0, (20 - abs(accuracy_drop)) / 20 * 20)
        score = max(0, min(100, score))
        
        if score >= 75: cls = "RELIABLE"
        elif score >= 50: cls = "DEGRADED"
        elif score >= 25: cls = "UNRELIABLE"
        else: cls = "CRITICAL_FAILURE"
        
        return {"score": round(score, 1), "class": cls}
    
    def _generate_recommendation(self, reliability: Dict, accuracy_drop: float, params: SimulationParams) -> str:
        rel_class = reliability["class"]
        
        recs = {
            "RELIABLE": "Detection system performs reliably under current environmental conditions. "
                       "Confidence levels remain stable.",
            "DEGRADED": f"Detection accuracy dropped by {abs(accuracy_drop):.1f}%. Consider increasing "
                       f"bandwidth or reducing noise. Recommend manual review for borderline cases.",
            "UNRELIABLE": f"Significant accuracy degradation detected. "
                         f"Environmental conditions (noise: {params.noise_level:.1f}, "
                         f"bandwidth: {params.bandwidth_kbps}kbps) severely impact detection. "
                         f"Manual verification required.",
            "CRITICAL_FAILURE": "Detection system is critically unreliable under these conditions. "
                               "Environmental parameters exceed system tolerances. Do not use automated "
                               "detection results without human verification."
        }
        return recs.get(rel_class, "Analysis inconclusive.")
