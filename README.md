# Role Fit Agent — Resume-to-JD Matcher & Career Fit Analyzer

An asynchronous FastAPI and LangChain agent service that evaluates a candidate's PDF resume against a target Job Description (JD), identifies genuine skill and experience gaps, rewrites resume bullet points strictly grounded in existing resume facts, and logs per-request execution traces with `request_id`.

## Key Features

- **Fully Asynchronous Agent Pipeline (`async`/`await`):** Uses `ainvoke` across tool calls and LLM hops to keep FastAPI non-blocking.
- **Fact-Grounded Resume Evaluation:** Evaluates resume alignment without fabricating skills, experience, or metrics, clearly separating direct matches, adjacent/transferable skills, and missing requirements.
- **Multi-Tool Agent Workflow:**
  1. `extract_resume_profile` — Parses candidate profile fields into structured JSON using Pydantic (`UploadResponse`).
  2. `analyze_skill_and_experience_gap` — Compares extracted profile data against the target JD to highlight matched skills/projects, missing requirements, and experience gaps.
  3. `rewrite_weak_resume_bullets` — Rewrites weak bullet points to align with the target JD while avoiding invented tools, claims, or metrics.
- **Request Tracing & Timing Logs:** Generates a per-request `request_id` in the router and logs hop durations, tool execution times, tools used, and final match decisions.
- **Safe Temporary File Handling:** Validates `.pdf` uploads and non-empty files, processes PDFs off the event loop via `run_in_threadpool`, and cleans up temporary files in a `finally` block.

## Project Structure

```text
.
├── main.py                  # FastAPI application entrypoint
├── routers/
│   └── apis.py              # /resume/upload endpoint, request_id & timing logs
├── src/
│   ├── agent.py             # Async agent loop, tools, prompts & logging
│   └── ingest.py            # PDF text ingestion logic
├── schemas/
│   └── schemas.py           # UploadResponse, AgentResponse & custom exceptions
├── utils/
│   └── config.py            # Environment settings (GOOGLE_API_KEY, TEMP_UPLOADS_DIR, etc.)
└── requirements.txt
```

## Setup & Installation

### 1. Clone the Repository

```bash
git clone [https://github.com/](https://github.com/)<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Create a Virtual Environment & Install Dependencies

```bash
python -m venv .venv
# Windows (PowerShell)
.venv\Scripts\Activate.ps1
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```env
GOOGLE_API_KEY=your_gemini_api_key_here
TEMP_UPLOADS_DIR=temp_uploads
```

### 4. Run the Server

```bash
uvicorn main:app --reload
```

For production/deployment:

```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

## API Usage

### `POST /resume/upload`

Accepts `multipart/form-data` with a `.pdf` resume file and target `jd` text.

#### Example (`curl`)

```bash
curl -X POST "[http://127.0.0.1:8000/resume/upload](http://127.0.0.1:8000/resume/upload)" \
  -F "file=@./sample_resume.pdf;type=application/pdf" \
  -F "jd=Looking for an AI / Backend Engineer with Python, FastAPI, and LLM experience..."
```

#### Sample Log Output

```text
[7ba487ca | INFO | [7ba487ca] Request started | filename=sample_resume.pdf | jd_len=1420]
[7ba487ca | INFO | [7ba487ca] Initial LLM call took 840.2ms | tool_calls=['extract_resume_profile']]
[7ba487ca | INFO | [7ba487ca] Step 1 -> Running tool 'extract_resume_profile']
[7ba487ca | INFO | [7ba487ca] Step 1 <- Tool 'extract_resume_profile' done in 1920.5ms]
...
[7ba487ca | INFO | [7ba487ca] Final response ready in 1150.0ms | matched=No | tools_used=[...]]
```

## Deployment Notes

- Because multi-hop LLM calls can take several seconds per request, deploy on a container or long-running Python environment (such as a Docker space or VM/cloud container service) rather than short-timeout serverless functions.
- Ensure `.env` and temporary upload folders remain excluded via `.gitignore`.