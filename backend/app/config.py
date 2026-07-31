from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    groq_api_key: str
    database_url: str
    primary_model: str
    reasoning_model: str
    allowed_origins: str
    enable_docs: bool = False

    class Config:
        env_file = ".env"


settings = Settings()
