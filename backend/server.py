from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timezone
import asyncio

from seed_data import (
    generate_policies,
    generate_discrepancies,
    generate_agent_log,
    STAGES,
    LOBS,
)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY", "")

app = FastAPI(title="Apex Insurance Platform API")
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class PolicySummary(BaseModel):
    id: str
    policy_number: str
    insured_name: str
    industry: str
    lob: str
    stage: str
    carrier: str
    premium: float
    effective_date: str
    expiration_date: str
    underwriter: Dict[str, str]
    broker: str
    updated_at: str
    decision: Optional[str] = None


class Discrepancy(BaseModel):
    id: str
    field: str
    domain: str
    severity: str
    source_of_truth: str
    source_doc: str
    issued_value: str
    issued_doc: str
    note: str
    status: str


class AgentEvent(BaseModel):
    id: str
    agent: str
    status: str
    message: str
    timestamp: str
    duration_ms: int


# ---------- Seed on startup ----------
@app.on_event("startup")
async def startup_event():
    count = await db.policies.count_documents({})
    if count == 0:
        policies = generate_policies()
        await db.policies.insert_many(policies)
        for p in policies:
            disc = generate_discrepancies(p["id"], p["lob"])
            log = generate_agent_log(p["id"])
            await db.discrepancies.insert_one({"policy_id": p["id"], "items": disc})
            await db.agent_logs.insert_one({"policy_id": p["id"], "events": log})
        logging.info(f"Seeded {len(policies)} policies and discrepancies.")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


# ---------- Endpoints ----------
@api_router.get("/")
async def root():
    return {"service": "apex-insurance-platform", "version": "1.0.0"}


@api_router.get("/dashboard/kpis")
async def dashboard_kpis():
    total = await db.policies.count_documents({})
    in_pipeline = await db.policies.count_documents({"stage": {"$nin": ["Released"]}})
    released = await db.policies.count_documents({"stage": "Released"})
    auto_clear = await db.policies.count_documents({"decision": "Auto Clear"})
    review_required = await db.policies.count_documents({"decision": "Review Required"})
    escalated = await db.policies.count_documents({"decision": "Escalate"})
    blocked = await db.policies.count_documents({"decision": "Block Release"})

    # Premium written
    cursor = db.policies.find({}, {"premium": 1, "_id": 0})
    premium_total = 0.0
    async for doc in cursor:
        premium_total += float(doc.get("premium", 0))

    # Severity counts across all discrepancies
    sev_counts = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0}
    async for d in db.discrepancies.find({}, {"_id": 0}):
        for item in d.get("items", []):
            sev = item.get("severity")
            if sev in sev_counts:
                sev_counts[sev] += 1

    return {
        "total_policies": total,
        "in_pipeline": in_pipeline,
        "released": released,
        "auto_clear": auto_clear,
        "review_required": review_required,
        "escalated": escalated,
        "blocked": blocked,
        "premium_written": premium_total,
        "severity_counts": sev_counts,
        "avg_cycle_days": 7.2,
        "auto_clear_rate": round((auto_clear / total) * 100, 1) if total else 0,
    }


@api_router.get("/dashboard/pipeline")
async def dashboard_pipeline():
    result = []
    for stage in STAGES:
        cursor = db.policies.find({"stage": stage}, {"_id": 0})
        items = []
        async for p in cursor:
            items.append(p)
        result.append({"stage": stage, "count": len(items), "policies": items})
    return result


@api_router.get("/policies", response_model=List[PolicySummary])
async def list_policies(
    stage: Optional[str] = None,
    lob: Optional[str] = None,
    q: Optional[str] = None,
):
    filt: Dict[str, Any] = {}
    if stage:
        filt["stage"] = stage
    if lob:
        filt["lob"] = lob
    if q:
        filt["$or"] = [
            {"insured_name": {"$regex": q, "$options": "i"}},
            {"policy_number": {"$regex": q, "$options": "i"}},
        ]
    cursor = db.policies.find(filt, {"_id": 0}).limit(200)
    items = []
    async for doc in cursor:
        items.append(doc)
    return items


@api_router.get("/policies/{policy_id}")
async def get_policy(policy_id: str):
    p = await db.policies.find_one({"id": policy_id}, {"_id": 0})
    if not p:
        raise HTTPException(404, "Policy not found")
    disc = await db.discrepancies.find_one({"policy_id": policy_id}, {"_id": 0})
    log = await db.agent_logs.find_one({"policy_id": policy_id}, {"_id": 0})
    return {
        "policy": p,
        "discrepancies": disc.get("items", []) if disc else [],
        "agent_log": log.get("events", []) if log else [],
    }


@api_router.post("/policies/{policy_id}/check")
async def run_policy_check(policy_id: str):
    """Simulate the agentic policy checking workflow (returns refreshed agent log + discrepancies)."""
    p = await db.policies.find_one({"id": policy_id}, {"_id": 0})
    if not p:
        raise HTTPException(404, "Policy not found")
    # Regenerate fresh log for animation effect
    log = generate_agent_log(policy_id)
    disc = generate_discrepancies(policy_id, p["lob"])
    await db.agent_logs.update_one(
        {"policy_id": policy_id}, {"$set": {"events": log}}, upsert=True
    )
    await db.discrepancies.update_one(
        {"policy_id": policy_id}, {"$set": {"items": disc}}, upsert=True
    )
    # Compute decision
    crit = sum(1 for d in disc if d["severity"] == "Critical")
    high = sum(1 for d in disc if d["severity"] == "High")
    if crit > 0:
        decision = "Block Release"
    elif high > 1:
        decision = "Escalate"
    elif high == 1:
        decision = "Review Required"
    else:
        decision = "Auto Clear"
    await db.policies.update_one(
        {"id": policy_id},
        {"$set": {"decision": decision, "stage": "Policy Checking", "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    return {"agent_log": log, "discrepancies": disc, "decision": decision}


@api_router.post("/policies/{policy_id}/decision")
async def update_decision(policy_id: str, payload: Dict[str, str]):
    action = payload.get("action")  # release | escalate | approve
    if action == "release":
        new_stage = "Released"
    elif action == "escalate":
        new_stage = "Policy Checking"
    else:
        new_stage = "Policy Checking"
    await db.policies.update_one(
        {"id": policy_id},
        {"$set": {"stage": new_stage, "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    return {"ok": True, "stage": new_stage}


@api_router.get("/exceptions")
async def list_exceptions():
    """Return all open discrepancies across policies."""
    result = []
    async for d in db.discrepancies.find({}, {"_id": 0}):
        p = await db.policies.find_one({"id": d["policy_id"]}, {"_id": 0})
        if not p:
            continue
        for item in d.get("items", []):
            if item.get("status") == "Open":
                result.append({
                    **item,
                    "policy_id": p["id"],
                    "insured_name": p["insured_name"],
                    "lob": p["lob"],
                    "carrier": p["carrier"],
                })
    return result


@api_router.get("/meta")
async def meta():
    return {"stages": STAGES, "lobs": LOBS}


# ---------- LLM-powered explanation ----------
@api_router.post("/policies/{policy_id}/explain")
async def explain_discrepancy(policy_id: str, payload: Dict[str, Any]):
    """Use Claude to explain a specific discrepancy and recommend remediation."""
    if not EMERGENT_LLM_KEY:
        raise HTTPException(500, "LLM key not configured")
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
    except Exception as e:
        raise HTTPException(500, f"LLM library unavailable: {e}")

    p = await db.policies.find_one({"id": policy_id}, {"_id": 0})
    if not p:
        raise HTTPException(404, "Policy not found")

    discrepancy = payload.get("discrepancy", {})
    system = (
        "You are an expert insurance policy checking analyst with deep knowledge of ACORD forms, "
        "ISO commercial lines forms, and standard underwriting practices. "
        "Given a single discrepancy from an automated policy validation, produce: "
        "(1) a one-paragraph plain-English explanation of why it matters, "
        "(2) a two-sentence recommended remediation, and "
        "(3) the regulatory/compliance risk if left unresolved. "
        "Keep total response under 200 words. Use markdown with headers '### Explanation', '### Remediation', '### Risk'."
    )
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"explain-{policy_id}-{discrepancy.get('id', 'na')}",
        system_message=system,
    ).with_model("anthropic", "claude-sonnet-4-6")

    msg = UserMessage(text=(
        f"Policy: {p['policy_number']} ({p['lob']}) — Insured: {p['insured_name']} — Carrier: {p['carrier']}\n\n"
        f"Discrepancy:\n"
        f"- Field: {discrepancy.get('field')}\n"
        f"- Domain: {discrepancy.get('domain')}\n"
        f"- Severity: {discrepancy.get('severity')}\n"
        f"- Source of Truth ({discrepancy.get('source_doc')}): {discrepancy.get('source_of_truth')}\n"
        f"- Issued Policy ({discrepancy.get('issued_doc')}): {discrepancy.get('issued_value')}\n"
        f"- Auto-detected note: {discrepancy.get('note')}\n"
    ))

    try:
        response = await chat.send_message(msg)
        return {"explanation": response}
    except Exception as e:
        raise HTTPException(500, f"LLM error: {e}")


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)
