from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class SignUp(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class SignIn(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    onboarded: bool
    is_guest: bool = False


class AuthOut(BaseModel):
    token: str
    user: UserOut


class ProfileIn(BaseModel):
    medication: str | None = Field(default=None, max_length=80)
    dose: str | None = Field(default=None, max_length=40)
    started_on: date | None = None
    goals: list[str] = Field(default_factory=list, max_length=12)
    concerns: list[str] = Field(default_factory=list, max_length=12)
    tone: Literal["warm", "direct", "detailed"] = "warm"
    completed: bool = True


class ProfileOut(ProfileIn):
    model_config = ConfigDict(from_attributes=True)


class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    role: str
    content: str
    created_at: datetime


class ConversationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    updated_at: datetime


class ConversationDetail(ConversationOut):
    messages: list[MessageOut]


class SendMessage(BaseModel):
    content: str = Field(min_length=1, max_length=8000)
