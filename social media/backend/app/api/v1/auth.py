"""Authentication API"""

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from app.core.security import verify_password, get_password_hash, create_access_token
import uuid
import json
import os

router = APIRouter()

USERS_FILE = "users.json"

def load_users():
    if os.path.exists(USERS_FILE):
        with open(USERS_FILE, "r") as f:
            return json.load(f)
    # Default initial admin user
    default_users = {
        "analyst@deepshield.ai": {
            "id": str(uuid.uuid4()),
            "email": "analyst@deepshield.ai",
            "username": "analyst",
            "hashed_password": get_password_hash("deepshield2024"),
            "role": "analyst"
        }
    }
    with open(USERS_FILE, "w") as f:
        json.dump(default_users, f)
    return default_users

def save_users(users):
    with open(USERS_FILE, "w") as f:
        json.dump(users, f)

def get_users_db():
    return load_users()


class LoginRequest(BaseModel):
    email: str
    password: str


class RegisterRequest(BaseModel):
    email: str
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict


@router.post("/login", response_model=TokenResponse)
async def login(request: LoginRequest):
    """Authenticate user and return JWT token"""
    users_db = get_users_db()
    user = users_db.get(request.email)
    
    if not user or not verify_password(request.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    token = create_access_token({
        "sub": user["id"],
        "email": user["email"],
        "role": user["role"]
    })
    
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user={
            "id": user["id"],
            "email": user["email"],
            "username": user["username"],
            "role": user["role"]
        }
    )


@router.post("/register", response_model=TokenResponse)
async def register(request: RegisterRequest):
    """Register new user"""
    users_db = get_users_db()
    if request.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    new_user = {
        "id": user_id,
        "email": request.email,
        "username": request.username,
        "hashed_password": get_password_hash(request.password),
        "role": "analyst"
    }
    users_db[request.email] = new_user
    save_users(users_db)
    
    token = create_access_token({
        "sub": user_id,
        "email": request.email,
        "role": "analyst"
    })
    
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user={"id": user_id, "email": request.email, "username": request.username, "role": "analyst"}
    )


@router.get("/me")
async def get_current_user_info(token: str = None):
    """Get current user info"""
    return {"message": "User profile endpoint"}
