import json
import logging
from typing import Literal
from langgraph.graph import StateGraph, START, END
from langchain_groq import ChatGroq
from langchain_core.messages import HumanMessage, SystemMessage

from .state import ComplaintAgentState
from .prompts import (
    CLASSIFY_INTENT_PROMPT,
    LOG_COMPLAINT_PROMPT,
    EDIT_COMPLAINT_PROMPT,
    EXTRACT_DOCUMENT_PROMPT,
    RISK_ASSESSMENT_PROMPT,
    COMPLETENESS_PROMPT,
)
from ..config import settings

logger = logging.getLogger(__name__)

primary_llm = ChatGroq(
    api_key=settings.groq_api_key,
    model=settings.primary_model,
    temperature=0,
)

reasoning_llm = ChatGroq(
    api_key=settings.groq_api_key,
    model=settings.reasoning_model,
    temperature=0.1,
)

MANDATORY_FIELDS = [
    "complaint_source", "customer_name", "product_name", "product_strength",
    "batch_number", "manufacturing_date", "expiry_date", "quantity_affected",
    "complaint_type", "complaint_date", "description",
]


def _parse_json(text: str) -> dict:
    """Strip markdown fences and parse JSON from LLM output."""
    text = text.strip()
    for fence in ("```json", "```"):
        if text.startswith(fence):
            text = text[len(fence):]
            break
    if text.endswith("```"):
        text = text[:-3]
    return json.loads(text.strip())


def _fallback_completeness(complaint_data: dict) -> dict:
    missing = [f for f in MANDATORY_FIELDS if not complaint_data.get(f)]
    score = int((len(MANDATORY_FIELDS) - len(missing)) / len(MANDATORY_FIELDS) * 100)
    return {
        "is_complete": len(missing) == 0,
        "missing_fields": missing,
        "completeness_score": score,
        "message": (
            f"Complaint is {score}% complete. Missing: {', '.join(missing)}."
            if missing else "All mandatory fields are filled."
        ),
    }


# ── Nodes ──────────────────────────────────────────────────────────────────────

def classify_intent_node(state: ComplaintAgentState) -> dict:
    if state.get("intent") == "extract":
        return {}

    existing = state.get("existing_complaint") or {}
    has_existing = any(v for v in existing.values() if v)
    user_message = state.get("user_message", "")

    context = f"User message: {user_message}\n"
    context += "Note: An existing complaint is loaded." if has_existing else "Note: No existing complaint yet."

    response = primary_llm.invoke([
        SystemMessage(content=CLASSIFY_INTENT_PROMPT),
        HumanMessage(content=context),
    ])

    raw = response.content.strip().lower()
    intent = "edit" if ("edit" in raw and has_existing) else "log"
    return {"intent": intent}


def log_complaint_node(state: ComplaintAgentState) -> dict:
    user_message = state.get("user_message", "")
    response = primary_llm.invoke([
        HumanMessage(content=LOG_COMPLAINT_PROMPT.format(input=user_message)),
    ])
    try:
        complaint_data = _parse_json(response.content)
    except Exception as e:
        logger.error("log_complaint parse error: %s | raw: %s", e, response.content[:200])
        complaint_data = {}

    return {
        "complaint_data": complaint_data,
        "ai_response_message": (
            "I've extracted the complaint details from your description. "
            "Please review the form on the left. You can ask me to update any field."
        ),
    }


def edit_complaint_node(state: ComplaintAgentState) -> dict:
    existing = state.get("existing_complaint") or {}
    user_message = state.get("user_message", "")
    response = primary_llm.invoke([
        HumanMessage(content=EDIT_COMPLAINT_PROMPT.format(
            existing_complaint=json.dumps(existing, indent=2),
            user_message=user_message,
        )),
    ])
    try:
        updated = _parse_json(response.content)
    except Exception as e:
        logger.error("edit_complaint parse error: %s", e)
        updated = existing

    return {
        "complaint_data": updated,
        "ai_response_message": (
            "I've updated the specified fields. All other complaint information is preserved."
        ),
    }


def extract_document_node(state: ComplaintAgentState) -> dict:
    document_text = state.get("document_text") or ""
    response = primary_llm.invoke([
        HumanMessage(content=EXTRACT_DOCUMENT_PROMPT.format(document_text=document_text)),
    ])
    try:
        complaint_data = _parse_json(response.content)
    except Exception as e:
        logger.error("extract_document parse error: %s", e)
        complaint_data = {}

    return {
        "complaint_data": complaint_data,
        "ai_response_message": (
            "I've extracted the complaint details from the uploaded document. "
            "The form has been populated. You can refine any field by describing the change."
        ),
    }


def assess_risk_node(state: ComplaintAgentState) -> dict:
    complaint_data = state.get("complaint_data") or {}
    if not any(v for v in complaint_data.values() if v):
        return {"risk_assessment": {}}

    prompt = RISK_ASSESSMENT_PROMPT.format(complaint_data=json.dumps(complaint_data, indent=2))

    for llm in (reasoning_llm, primary_llm):
        try:
            response = llm.invoke([HumanMessage(content=prompt)])
            risk = _parse_json(response.content)
            return {"risk_assessment": risk}
        except Exception as e:
            logger.warning("risk_assessment attempt failed: %s", e)

    return {
        "risk_assessment": {
            "severity": "Major",
            "priority": "High",
            "risk_score": 5,
            "regulatory_reportability": False,
            "suggested_action": "Route complaint to QA team for investigation.",
            "root_cause_hypothesis": "To be determined upon detailed investigation.",
            "capa_recommendation": "Initiate complaint investigation per SOP. Document findings.",
            "complaint_summary": "Complaint logged and pending QA review.",
        }
    }


def check_completeness_node(state: ComplaintAgentState) -> dict:
    complaint_data = state.get("complaint_data") or {}
    return {"completeness": _fallback_completeness(complaint_data)}


# ── Routing ────────────────────────────────────────────────────────────────────

def route_after_classify(
    state: ComplaintAgentState,
) -> Literal["log_complaint", "edit_complaint", "extract_document"]:
    intent = state.get("intent", "log")
    if intent == "edit":
        return "edit_complaint"
    if intent == "extract":
        return "extract_document"
    return "log_complaint"


# ── Graph ──────────────────────────────────────────────────────────────────────

def build_complaint_graph():
    builder = StateGraph(ComplaintAgentState)

    builder.add_node("classify_intent", classify_intent_node)
    builder.add_node("log_complaint", log_complaint_node)
    builder.add_node("edit_complaint", edit_complaint_node)
    builder.add_node("extract_document", extract_document_node)
    builder.add_node("assess_risk", assess_risk_node)
    builder.add_node("check_completeness", check_completeness_node)

    builder.add_edge(START, "classify_intent")
    builder.add_conditional_edges(
        "classify_intent",
        route_after_classify,
        {
            "log_complaint": "log_complaint",
            "edit_complaint": "edit_complaint",
            "extract_document": "extract_document",
        },
    )
    builder.add_edge("log_complaint", "assess_risk")
    builder.add_edge("edit_complaint", "assess_risk")
    builder.add_edge("extract_document", "assess_risk")
    builder.add_edge("assess_risk", "check_completeness")
    builder.add_edge("check_completeness", END)

    return builder.compile()


complaint_graph = build_complaint_graph()
