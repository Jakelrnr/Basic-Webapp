import os
from pathlib import Path
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt
from dotenv import load_dotenv
from fastapi import Cookie, HTTPException, Response, status
from sqlalchemy import select

from models import tables
from user_db import engine

# Ensure .env is loaded from the backend directory
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

SECRET_KEY = os.environ.get("JWT_SECRET", "Yongbokontop")
COOKIE_NAME = "session"
users = tables["users"]


def hash_password(password: str) -> str:
    hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())
    return hashed.decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    if not hashed:
        return False
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


def set_session_cookie(response: Response, user_id: int) -> None:
    now = datetime.now(timezone.utc)
    token = jwt.encode(
        {"sub": str(user_id), "iat": now, "exp": now + timedelta(hours=8)},
        SECRET_KEY,
        algorithm="HS256",
    )
    response.set_cookie(
        key=COOKIE_NAME,
        value=token,
        httponly=True,
        samesite="lax",
        max_age=3600 * 8,
        path="/",
        secure=os.environ.get("COOKIE_SECURE", "0") == "1",
    )


def _resolve_user_from_token(session_token: str | None) -> dict | None:
    """Decode a session cookie and return the user dict (without password), or None."""
    if not session_token:
        return None

    try:
        payload = jwt.decode(
            session_token,
            SECRET_KEY,
            algorithms=["HS256"]
        )
        user_id = int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        return None

    with engine.connect() as conn:
        row = conn.execute(
            select(users).where(users.c.id == user_id)
        ).mappings().first()

    if row is None:
        return None

    return {
        k: v for k, v in row.items()
        if k != "password"
    }


def get_optional_user(
    session_token: str | None = Cookie(default=None, alias=COOKIE_NAME)
) -> dict | None:
    """Return the signed-in user dict or None for anonymous website visitors."""
    user = _resolve_user_from_token(session_token)
    if user and user.get("status") in ("suspended", "rejected"):
        return None
    return user


def get_curr_user(
    session_token: str | None = Cookie(default=None, alias=COOKIE_NAME)
) -> dict:
    user = _resolve_user_from_token(session_token)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not logged in"
        )

    if user.get("status") in ("suspended", "rejected"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Your account is {user['status']}."
        )

    return user


# Alias for compatibility
get_current_user = get_curr_user
