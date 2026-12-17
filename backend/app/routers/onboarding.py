from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Profile, User
from app.schemas import ProfileIn, ProfileOut
from app.security import current_user

router = APIRouter(prefix="/api/onboarding", tags=["onboarding"])


@router.get("", response_model=ProfileOut | None)
def get_profile(user: User = Depends(current_user)):
    return user.profile


@router.put("", response_model=ProfileOut)
def save_profile(body: ProfileIn, user: User = Depends(current_user), db: Session = Depends(get_db)):
    profile = db.get(Profile, user.id) or Profile(user_id=user.id)
    for field, value in body.model_dump().items():
        setattr(profile, field, value)
    db.add(profile)
    db.commit()
    return profile
