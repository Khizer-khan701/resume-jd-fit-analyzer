import os
from fastapi import FastAPI
from utils.config import settings
from routers.apis import router as resume_router

os.makedirs(settings.TEMP_UPLOADS_DIR, exist_ok=True)

app = FastAPI(
    title="Resume-to-JD Matcher Agent API",
    description="Evaluates a PDF resume against a Job Description using a LangChain ReAct agent.",
    version="0.1.0",
)

app.include_router(resume_router)


@app.get("/health", tags=["health"])
def health_check():
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)