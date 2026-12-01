from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    claude_model: str = "claude-opus-5-5"
    anthropic_api_key: str = ""
    # auto: Claude when a key is configured, otherwise built-in demo answers. Use "claude" to force
    # Claude (e.g. with an `ant auth login` profile and no key), or "demo" to never call the API.
    assistant_mode: str = "auto"
    # Public "try it" chat bubble on the website: requests per visitor per 10 minutes (demo answers only).
    public_demo_limit: int = 20
    jwt_secret: str = "change-me"
    jwt_ttl_minutes: int = 60 * 24 * 7
    database_url: str = "sqlite:///./cadence.db"
    cors_origins: str = "http://localhost:5173"
    data_dir: str = "../data/curated/comments"

    stun_urls: str = "stun:stun.l.google.com:19302"
    turn_urls: str = ""
    turn_secret: str = ""
    turn_ttl_seconds: int = 3600

    @staticmethod
    def _split(value: str) -> list[str]:
        return [v.strip() for v in value.split(",") if v.strip()]

    @property
    def cors_origin_list(self) -> list[str]:
        return self._split(self.cors_origins)

    @property
    def stun_url_list(self) -> list[str]:
        return self._split(self.stun_urls)

    @property
    def turn_url_list(self) -> list[str]:
        return self._split(self.turn_urls)


@lru_cache
def get_settings() -> Settings:
    return Settings()
