"""Database Models"""

from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, JSON, ForeignKey, Text, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base
import uuid
import enum


class MediaType(str, enum.Enum):
    IMAGE = "image"
    VIDEO = "video"
    AUDIO = "audio"


class ScanStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class AlertSeverity(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    username = Column(String(100), unique=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="analyst")
    is_active = Column(Boolean, default=True)
    avatar_url = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    last_login = Column(DateTime(timezone=True), nullable=True)

    scans = relationship("ScanJob", back_populates="user")
    alerts = relationship("Alert", back_populates="user")


class ScanJob(Base):
    __tablename__ = "scan_jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    # Input
    media_type = Column(Enum(MediaType), nullable=False)
    source_url = Column(String(2000), nullable=True)
    file_path = Column(String(1000), nullable=True)
    platform = Column(String(100), nullable=True)
    
    # Status
    status = Column(Enum(ScanStatus), default=ScanStatus.PENDING)
    progress = Column(Integer, default=0)
    celery_task_id = Column(String(255), nullable=True)
    
    # Results
    result = Column(String(10), nullable=True)  # REAL / FAKE
    confidence = Column(Float, nullable=True)
    trust_score = Column(Integer, nullable=True)
    flags = Column(JSON, default=list)
    heatmap_url = Column(String(1000), nullable=True)
    explanation = Column(Text, nullable=True)
    metadata = Column(JSON, default=dict)
    
    # Simulation
    simulation_run = Column(Boolean, default=False)
    simulation_params = Column(JSON, nullable=True)
    simulation_result = Column(JSON, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)

    user = relationship("User", back_populates="scans")
    alerts = relationship("Alert", back_populates="scan")


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    scan_id = Column(UUID(as_uuid=True), ForeignKey("scan_jobs.id"), nullable=True)
    
    title = Column(String(500), nullable=False)
    message = Column(Text, nullable=False)
    severity = Column(Enum(AlertSeverity), default=AlertSeverity.MEDIUM)
    is_read = Column(Boolean, default=False)
    metadata = Column(JSON, default=dict)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="alerts")
    scan = relationship("ScanJob", back_populates="alerts")


class SocialNode(Base):
    __tablename__ = "social_nodes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    scan_id = Column(UUID(as_uuid=True), ForeignKey("scan_jobs.id"), nullable=False)
    
    platform = Column(String(100))
    account_id = Column(String(255))
    account_name = Column(String(500))
    follower_count = Column(Integer, default=0)
    post_count = Column(Integer, default=0)
    trust_score = Column(Float, default=50.0)
    is_bot = Column(Boolean, default=False)
    propagation_count = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class SimulationRun(Base):
    __tablename__ = "simulation_runs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    scan_id = Column(UUID(as_uuid=True), ForeignKey("scan_jobs.id"), nullable=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    
    # Parameters
    noise_level = Column(Float, default=0.3)
    compression_ratio = Column(Float, default=0.7)
    bandwidth_kbps = Column(Integer, default=1000)
    latency_ms = Column(Integer, default=50)
    packet_loss_pct = Column(Float, default=0.0)
    frame_drop_rate = Column(Float, default=0.0)
    
    # Results
    baseline_confidence = Column(Float, nullable=True)
    simulated_confidence = Column(Float, nullable=True)
    accuracy_drop = Column(Float, nullable=True)
    distortion_score = Column(Float, nullable=True)
    status = Column(String(50), default="pending")
    result_data = Column(JSON, default=dict)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)
