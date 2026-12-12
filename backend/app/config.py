from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    app_name: str = "Store API"
    app_env: str = "development"
    database_url: str
    jwt_secret: str
    jwt_issuer: str = "store-api"
    jwt_expire_minutes: int = 60
    admin_email: str
    admin_password_hash: str
    cors_origins: str = "http://localhost:5173"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

settings = Settings()
