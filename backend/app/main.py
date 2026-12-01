import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import db as dbmod
from app.config import get_settings
from app.routers import auth, chat, demo, onboarding, rtc


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Creates tables on first start. For schema changes later, add Alembic migrations.
    dbmod.Base.metadata.create_all(dbmod.engine)
    yield


logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
app = FastAPI(title="Cadence API", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
for r in (auth.router, onboarding.router, chat.router, demo.router, rtc.router):
    app.include_router(r)


@app.get("/api/health")
def health():
    # "assistant" tells the frontend whether chat runs on Claude or on built-in demo answers.
    return {"status": "ok", "assistant": chat.get_assistant().mode}
