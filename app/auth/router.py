"""Auth endpoints: login and current user."""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.auth.service import authenticate, create_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


class LoginRequest(BaseModel):
    username: str
    password: str


@router.post("/login")
def login(body: LoginRequest):
    user = authenticate(body.username.strip(), body.password)
    if user is None:
        raise HTTPException(status_code=401, detail="Incorrect username or password")
    return {
        "token": create_token(user["id"]),
        "user": {
            "id": user["id"],
            "username": user["username"],
            "full_name": user["full_name"],
            "role": user["role"],
        },
    }


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return user
