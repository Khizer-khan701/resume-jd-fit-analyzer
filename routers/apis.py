from fastapi import APIRouter, HTTPException, status, UploadFile, File, Form
from fastapi.concurrency import run_in_threadpool
import os
import uuid
import shutil
from src.ingest import ingest_pdf
from utils.config import settings
from schemas.schemas import UploadResponse,AgentResponse
from schemas.schemas import DocumentIngestinError,MatchingError
from src.agent import run_agent
import uuid
import time 
import logging
from schemas.schemas import ModelUnavailableError, is_transient_503

router=APIRouter(prefix="/resume",tags=["resume_jd_matching"])



logger=logging.getLogger("resume_matcher")
logging.basicConfig(level=logging.INFO,format="[%(asctime)s | %(levelname)s | %(message)s]")

@router.post("/upload",response_model=AgentResponse,status_code=status.HTTP_200_OK)
async def upload_file(jd: str= Form(...,description="Target Job Description text"), file: UploadFile=File(...)):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resume must be .pdf file"
        )
    file.file.seek(0,os.SEEK_END)
    file_size=file.file.tell()
    file.file.seek(0)
    
    if file_size==0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded Resume PDF File empty (0 bytes)"
        )
    
    safe_temp_name=f"{uuid.uuid4()}_{os.path.basename(file.filename)}"
    temp_path=os.path.join(settings.TEMP_UPLOADS_DIR,safe_temp_name)
    
    request_id=uuid.uuid4().hex[:8]
    start_time=time.perf_counter()
    logger.info(f"[{request_id}] Request started | filename={file.filename} | jd_len={len(jd)}")
    
    try:
        with open(temp_path,"wb") as buffer:
            shutil.copyfileobj(file.file,buffer)
        result=await run_in_threadpool(ingest_pdf,temp_path)
        
        run_agent_response = await run_agent(result, jd, request_id=request_id)
        return run_agent_response

    except ModelUnavailableError as exc:
        raise HTTPException(
            status_code=503,
            detail="Gemini model is currently experiencing high demand. Please Try again in moment"
        ) from exc
    except Exception as exc:
        if is_transient_503(exc):
            raise HTTPException(
                status_code=503,
                detail="Gemini model is currently experiencing high demand. Please try again in a moment.",
            ) from exc

        raise HTTPException(
            status_code=500,
            detail=f"Failed to process resume analysis: {exc}",
        ) from exc
        
    except DocumentIngestinError as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)) 
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)
    