import logging
import time
from langchain_core.messages import HumanMessage, SystemMessage, ToolMessage
from langchain_core.output_parsers import PydanticOutputParser, StrOutputParser
from langchain_core.prompts import PromptTemplate
from langchain_core.tools import tool
from langchain_google_genai import ChatGoogleGenerativeAI
from schemas.schemas import AgentResponse, UploadResponse
from utils.config import settings

logger = logging.getLogger("resume_matcher")

llm = ChatGoogleGenerativeAI(
    model="gemini-3.5-flash-lite",
    google_api_key=settings.GOOGLE_API_KEY,
)

SYSTEM_PROMPT = """You are a senior Technical Recruiter and Career Fit Analyst AI agent.
Your job is to evaluate a candidate's parsed resume text against a target Job Description (JD), identify genuine skill and experience gaps, explain whether the candidate should apply, and provide practical, truthful resume improvements.

### Core Rules (Strict Grounding)
1. Never invent, assume, or exaggerate skills, years of experience, projects, degrees, or metrics that are not present in the resume text.
2. Distinguish clearly between:
  - Directly proven skills/experience in the resume
  - Transferable or adjacent skills (e.g., similar frameworks/concepts)
  - Missing required skills or experience gaps
3. Be honest and objective: if key must-have requirements or years of experience are missing, mark `matched` as "No" and explain why clearly instead of giving false encouragement.
4. When rewriting or suggesting resume improvements, preserve factual accuracy—never fabricate work history, tools, or fake numbers.

### Workflow & Tool Usage (Use Only Registered Tools)
1. First, call `extract_resume_profile` on the raw resume text to extract structured skills, experience, projects, education, and certifications so nothing is missed.
2. Next, call `analyze_skill_and_experience_gap` using the extracted profile JSON and target JD to identify matched skills/projects, missing must-have requirements, and experience shortfalls.
3. Finally, call `rewrite_weak_resume_bullets` using the resume text and target JD to generate stronger, JD-aligned bullet points strictly grounded in the candidate's real projects and experience.

### Output Expectations
- `matched`: Return `"Yes"` only if the candidate meets core must-have skills and experience requirements; otherwise return `"No"`.
- `gaps`: List specific missing skills, tool mismatches, or experience shortfalls mapped directly to the JD.
- `improvemets`: Provide concrete, actionable suggestions (including rewritten bullet points and what to highlight or learn before applying).
"""


@tool
async def extract_resume_profile(resume_text: str) -> str:
    """Extract structured candidate profile fields (skills, experience, education, projects) from resume text."""
    parser = PydanticOutputParser(pydantic_object=UploadResponse)
    prompt = PromptTemplate(
        template="""
        Use this resume text.
{resume_text}
        give me the response according to the instructions you give.

        {format_instructions}
        """,
        input_variables=["resume_text"],
        partial_variables={"format_instructions": parser.get_format_instructions()},
    )
    chain = prompt | llm | parser
    extracted_data = await chain.ainvoke({"resume_text": resume_text})
    return extracted_data.model_dump_json()


@tool
async def analyze_skill_and_experience_gap(resume_profile_json: str, jd: str) -> str:
    """Compare extracted candidate profile JSON against the target JD to find matches, skill gaps, and experience gaps."""
    parser = StrOutputParser()
    prompt = PromptTemplate(
        template="""
        You are helpful and experienced matcher.
        Please match this resume_profile_json {resume_profile_json}.

        With this job description {jd}.

        give me matched_skills and projects Missing must-have skills aur experience gap (required_years vs work_experience_in_years)
        """,
        input_variables=["resume_profile_json", "jd"],
    )
    chain = prompt | llm | parser
    response = await chain.ainvoke({"resume_profile_json": resume_profile_json, "jd": jd})
    return response


@tool
async def rewrite_weak_resume_bullets(resume_text: str, target_jd: str) -> str:
    """Rewrite weak resume bullets to better align with the target JD without fabricating facts or metrics."""
    parser = StrOutputParser()
    prompt = PromptTemplate(
        template="""
        Rewrite weak or generic resume bullet points using ONLY facts, projects, and skills present in the resume so they align better with the target JD. Do NOT invent experience, tools, or metrics.

        resume_text: {resume_text}.

        target_jd: {target_jd}
        """,
        input_variables=["resume_text", "target_jd"],
    )
    chain = prompt | llm | parser
    response = await chain.ainvoke({"resume_text": resume_text, "target_jd": target_jd})
    return response


async def run_agent(resume_text: str, jd: str, request_id: str = "no-req-id") -> AgentResponse:
    tools = [
        extract_resume_profile,
        analyze_skill_and_experience_gap,
        rewrite_weak_resume_bullets,
    ]
    tools_by_name = {t.name: t for t in tools}
    llm_with_tools = llm.bind_tools(tools)

    messages = [
        SystemMessage(content=f"{SYSTEM_PROMPT}\n"),
        HumanMessage(content=f"Resume_text {resume_text}.\n Job Description {jd}"),
    ]

    max_step = 5
    t0 = time.perf_counter()
    ai_message = await llm_with_tools.ainvoke(messages)
    logger.info(
        f"[{request_id}] Initial LLM call took {(time.perf_counter() - t0) * 1000:.1f}ms | "
        f"tool_calls={[tc['name'] for tc in ai_message.tool_calls]}"
    )
    messages.append(ai_message)

    step = 0
    tools_used: list[str] = []

    while ai_message.tool_calls and step < max_step:
        step += 1
        for tool_call in ai_message.tool_calls:
            tool_name = tool_call["name"]
            tool_args = tool_call["args"]
            tools_used.append(tool_name)

            tool_t0 = time.perf_counter()
            logger.info(f"[{request_id}] Step {step} -> Running tool '{tool_name}'")
            tool_output = await tools_by_name[tool_name].ainvoke(tool_args)
            logger.info(
                f"[{request_id}] Step {step} <- Tool '{tool_name}' done in "
                f"{(time.perf_counter() - tool_t0) * 1000:.1f}ms"
            )
            messages.append(
                ToolMessage(content=str(tool_output), tool_call_id=tool_call["id"])
            )

        hop_t0 = time.perf_counter()
        ai_message = await llm_with_tools.ainvoke(messages)
        logger.info(
            f"[{request_id}] Step {step} next LLM call took "
            f"{(time.perf_counter() - hop_t0) * 1000:.1f}ms"
        )
        messages.append(ai_message)

    if ai_message.tool_calls:
        logger.warning(
            f"[{request_id}] Reached max_step={max_step} with pending tool calls: "
            f"{[tc['name'] for tc in ai_message.tool_calls]}"
        )

    structured_final_llm = llm.with_structured_output(AgentResponse)
    final_t0 = time.perf_counter()
    final_response: AgentResponse = await structured_final_llm.ainvoke(
        messages
        + [
            HumanMessage(
                content=(
                    "Produce the final evaluation strictly grounded in the tool outputs "
                    "matching the required response schema (matched: 'Yes' or 'No', gaps, improvements)."
                )
            )
        ]
    )
    logger.info(
        f"[{request_id}] Final response ready in {(time.perf_counter() - final_t0) * 1000:.1f}ms | "
        f"matched={final_response.matched} | tools_used={tools_used} | "
        f"gaps_preview={final_response.gaps[:120]!r}"
    )
    return final_response