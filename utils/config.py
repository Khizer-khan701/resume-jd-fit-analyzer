from pydantic_settings import BaseSettings,SettingsConfigDict

class Setting(BaseSettings):
    GOOGLE_API_KEY: str
    TEMP_UPLOADS_DIR: str= "temp_uploads"
    
    model_config=SettingsConfigDict(env_file=".env",extra="ignore")

settings=Setting()