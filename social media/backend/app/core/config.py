"""Application Configuration"""

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # App
    APP_NAME: str = "DeepShield AI"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "changeme-in-production-super-secret-key-32chars"
    
    # Database
    DATABASE_URL: str = "postgresql+asyncpg://deepfake_user:deepfake_secure_pass_2024@localhost:5432/deepfake_db"
    
    # Redis
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # Celery
    CELERY_BROKER_URL: str = "redis://localhost:6379/1"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/2"
    
    # MinIO / Object Storage
    MINIO_ENDPOINT: str = "localhost:9000"
    MINIO_ACCESS_KEY: str = "minio_admin"
    MINIO_SECRET_KEY: str = "minio_secure_2024"
    MINIO_BUCKET: str = "deepshield-media"
    MINIO_USE_SSL: bool = False
    
    # JWT
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 1440  # 24 hours
    
    # AI Models
    MODEL_CONFIDENCE_THRESHOLD: float = 0.65
    MAX_VIDEO_FRAMES: int = 30
    MAX_FILE_SIZE_MB: int = 500
    
    # Simulation
    DEFAULT_NOISE_LEVEL: float = 0.3
    MAX_SIMULATION_ITERATIONS: int = 100
    
    class Config:
        env_file = ".env"
        extra = "allow"


settings = Settings()
