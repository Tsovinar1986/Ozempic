import secrets

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import User
from app.schemas import AuthOut, SignIn, SignUp, UserOut
from app.security import create_token, current_user, hash_password, verify_password

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/signup", response_model=AuthOut, status_code=status.HTTP_201_CREATED)
def signup(body: SignUp, db: Session = Depends(get_db)):
    email = body.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists")
    user = User(email=email, name=body.name.strip(), password_hash=hash_password(body.password))
    db.add(user)
    db.commit()
    return AuthOut(token=create_token(user.id), user=UserOut.model_validate(user))


@router.post("/signin", response_model=AuthOut)
def signin(body: SignIn, db: Session = Depends(get_db)):
    user = db.scalar(select(User).where(User.email == body.email.lower()))
    if not user or not verify_password(user.password_hash, body.password):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Wrong email or password")
    return AuthOut(token=create_token(user.id), user=UserOut.model_validate(user))


@router.post("/guest", response_model=AuthOut, status_code=status.HTTP_201_CREATED)
def guest(db: Session = Depends(get_db)):
    """Start using Cadence without an account. The guest gets a normal (but anonymous) user, so
    onboarding and chats work as usual; /claim later turns it into a real account."""
    user = User(email=f"guest-{secrets.token_hex(8)}@guest.cadence.invalid", name="Guest",
                password_hash=hash_password(secrets.token_urlsafe(32)), is_guest=True)
    db.add(user)
    db.commit()
    return AuthOut(token=create_token(user.id), user=UserOut.model_validate(user))


@router.post("/claim", response_model=AuthOut)
def claim(body: SignUp, user: User = Depends(current_user), db: Session = Depends(get_db)):
    """Turn the current guest into a real account, keeping onboarding answers and chats."""
    if not user.is_guest:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This account is already saved")
    email = body.email.lower()
    if db.scalar(select(User).where(User.email == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email already exists")
    user.email, user.name = email, body.name.strip()
    user.password_hash = hash_password(body.password)
    user.is_guest = False
    db.commit()
    return AuthOut(token=create_token(user.id), user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def me(user: User = Depends(current_user)):
    return user
