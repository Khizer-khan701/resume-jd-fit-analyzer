from pydantic import BaseModel,Field
from typing import Literal

class UploadResponse(BaseModel):
    skills: list[str]=Field(description="list of the skills mention in that resume")
    work_experience_in_years: int= Field(description="How many total working years mention in that resume")
    work_experience_details:str= Field(description="work experience mention in this resume")
    education: str= Field(description="Eduction which is mention in this resume")
    projects: str= Field(description="projects which is mention in this resume")
    certifications: str= Field(description="Ceritficates which is mention in this resume")
    achievements: str= Field(description="Achievements which is mention in this resume")
    langauges: list[str]=Field(description="languages which is mention in this resume")

class AgentResponse(BaseModel):
    matched: Literal["Yes","No"]=Field(description="Resume matched with job description or not.")
    gaps: str=Field(description="gaps found in resume according to the job description")
    improvements: str=Field(description="suggest improvements in the resume")

class DocumentIngestinError(Exception):
    pass

class MatchingError(Exception):
    pass

class ModelUnavailableError(Exception):
    """Raised when the LLM provider returns 503 / temporary overload."""
    
def is_transient_503(exc: Exception) -> bool:
    msg = str(exc).lower()
    return "503" in msg or "unavailable" in msg or "high demand" in msg