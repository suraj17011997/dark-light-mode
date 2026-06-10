"""Mock seed data for the Insurance Platform."""
from datetime import datetime, timezone, timedelta
import random

LOBS = ["CGL", "Commercial Auto", "Commercial Property", "Workers Comp"]
STAGES = [
    "Submission",
    "Market Clearance",
    "Quoting",
    "Proposal",
    "Binding",
    "Issuance",
    "Policy Checking",
    "Released",
]

CARRIERS = [
    "Travelers",
    "Liberty Mutual",
    "Chubb",
    "The Hartford",
    "Zurich North America",
    "AIG",
    "CNA",
    "Nationwide",
]

UNDERWRITERS = [
    {"name": "Sarah Chen", "initials": "SC"},
    {"name": "Marcus Rivera", "initials": "MR"},
    {"name": "Priya Anand", "initials": "PA"},
    {"name": "James O'Brien", "initials": "JO"},
    {"name": "Diane Kowalski", "initials": "DK"},
]

INSUREDS = [
    ("Northwind Logistics LLC", "Transportation"),
    ("Crestline Manufacturing Inc.", "Manufacturing"),
    ("Riverbend Construction Co.", "Construction"),
    ("Apex Tech Solutions", "Technology"),
    ("Meridian Healthcare Partners", "Healthcare"),
    ("Sterling Hospitality Group", "Hospitality"),
    ("Cascade Retail Holdings", "Retail"),
    ("Ironclad Security Services", "Security"),
    ("Beacon Education Trust", "Education"),
    ("Harbor View Restaurants", "F&B"),
    ("Summit Energy Partners", "Energy"),
    ("Vanguard Property Mgmt", "Real Estate"),
    ("Olympic Foods Distribution", "Distribution"),
    ("Pinnacle Engineering LLC", "Engineering"),
    ("Cornerstone Builders Inc", "Construction"),
    ("Evergreen Landscaping Co.", "Services"),
    ("Atlas Freight Systems", "Transportation"),
    ("Brightline Pharmacies", "Healthcare"),
    ("Coastal Marine Outfitters", "Retail"),
    ("Granite State Plumbing", "Trades"),
]


def _now():
    return datetime.now(timezone.utc)


def generate_policies():
    random.seed(42)
    policies = []
    base = _now()
    for idx, (name, industry) in enumerate(INSUREDS):
        lob = LOBS[idx % len(LOBS)]
        stage = STAGES[idx % len(STAGES)]
        carrier = random.choice(CARRIERS)
        uw = random.choice(UNDERWRITERS)
        premium = random.choice([12500, 24800, 38700, 47200, 65400, 88900, 112000, 156000, 220000])
        eff = base + timedelta(days=random.randint(-90, 60))
        exp = eff + timedelta(days=365)
        policy = {
            "id": f"POL-{2026000 + idx}",
            "policy_number": f"POL-{2026000 + idx}",
            "insured_name": name,
            "industry": industry,
            "lob": lob,
            "stage": stage,
            "carrier": carrier,
            "premium": premium,
            "effective_date": eff.date().isoformat(),
            "expiration_date": exp.date().isoformat(),
            "underwriter": uw,
            "broker": "Aon Risk Services" if idx % 3 == 0 else ("Marsh McLennan" if idx % 3 == 1 else "Lockton Companies"),
            "fein": f"{random.randint(10, 99)}-{random.randint(1000000, 9999999)}",
            "address": f"{random.randint(100, 9999)} {random.choice(['Main', 'Oak', 'Park', 'Elm', 'Lake'])} St, {random.choice(['Boston, MA', 'Chicago, IL', 'Dallas, TX', 'Seattle, WA', 'Atlanta, GA'])}",
            "created_at": (base - timedelta(days=random.randint(5, 60))).isoformat(),
            "updated_at": (base - timedelta(hours=random.randint(1, 72))).isoformat(),
            "submission_id": f"SUB-{50000 + idx}",
            "binder_id": f"BND-{30000 + idx}" if STAGES.index(stage) >= 4 else None,
            "decision": _decision_for_stage(stage, idx),
        }
        policies.append(policy)
    return policies


def _decision_for_stage(stage, idx):
    if STAGES.index(stage) < 6:
        return None
    outcomes = ["Auto Clear", "Review Required", "Escalate", "Block Release"]
    weights = [4, 5, 2, 1]
    random.seed(idx)
    return random.choices(outcomes, weights=weights, k=1)[0]


def generate_discrepancies(policy_id, lob):
    """Generate realistic discrepancies for a policy."""
    random.seed(hash(policy_id) % (2**31))
    discrepancies_pool = {
        "CGL": [
            ("Each Occurrence Limit", "Coverage", "Critical", "$1,000,000", "$500,000", "Issued limit lower than approved binder"),
            ("Named Insured", "Header", "High", "Northwind Logistics LLC", "Northwind Logistic LLC", "DBA spelling mismatch with ACORD 125"),
            ("Waiver of Subrogation", "Endorsement", "High", "Required - ABC Corp", "Not Attached", "Required endorsement missing from policy"),
            ("General Aggregate Limit", "Coverage", "Medium", "$2,000,000", "$2,000,000", "Match"),
            ("Effective Date", "Header", "Low", "2026-03-01", "2026-03-01", "Match"),
            ("Premium - Total", "Financial", "Critical", "$47,200", "$45,800", "Premium variance of $1,400 vs binder"),
            ("Class Code 91585", "Schedule", "Medium", "Payroll $1,200,000", "Payroll $1,150,000", "Exposure base mismatch"),
        ],
        "Commercial Auto": [
            ("Liability Limit (CSL)", "Coverage", "Critical", "$1,000,000", "$500,000", "CSL limit reduced without authorization"),
            ("Vehicle 2 - VIN", "Schedule", "High", "1FTFW1ET5DFA12345", "Missing", "Approved vehicle not on schedule"),
            ("UM/UIM", "Coverage", "High", "Selected", "Rejected", "Coverage election mismatch"),
            ("Comprehensive Deductible", "Coverage", "Medium", "$1,000", "$2,500", "Deductible higher than quoted"),
            ("Driver - License State", "Schedule", "Low", "TX", "TX", "Match"),
            ("Premium - Total", "Financial", "Critical", "$38,700", "$41,200", "Premium higher than binder"),
        ],
        "Commercial Property": [
            ("Building 1 - Limit", "Coverage", "Critical", "$2,500,000", "$1,800,000", "Building limit reduced from binder"),
            ("Mortgagee - First National Bank", "Schedule", "High", "Listed", "Not Listed", "Required mortgagee missing"),
            ("Flood Coverage", "Coverage", "High", "Included", "Excluded", "Catastrophe coverage missing"),
            ("Wind Deductible", "Coverage", "Medium", "2%", "5%", "Wind deductible higher than approved"),
            ("Year Built", "Schedule", "Low", "1998", "1998", "Match"),
            ("Business Income Limit", "Coverage", "Medium", "$500,000", "$500,000", "Match"),
        ],
        "Workers Comp": [
            ("Covered State - CA", "Header", "Critical", "Listed", "Not Listed", "Required state coverage missing"),
            ("Class Code 5403 - Payroll", "Schedule", "High", "$850,000", "$720,000", "Payroll exposure mismatch"),
            ("EL Each Accident Limit", "Coverage", "High", "$1,000,000", "$500,000", "EL limit lower than quoted"),
            ("Experience Mod Factor", "Financial", "Medium", "0.92", "1.00", "Modifier not applied"),
            ("Stop Gap Coverage", "Endorsement", "High", "Required", "Missing", "Required endorsement missing"),
            ("Premium - Total", "Financial", "Critical", "$112,000", "$108,400", "Premium variance from binder"),
        ],
    }
    pool = discrepancies_pool.get(lob, discrepancies_pool["CGL"])
    selected = random.sample(pool, k=min(len(pool), random.randint(3, 5)))
    items = []
    for i, (field, domain, severity, sot, issued, note) in enumerate(selected):
        # Only flag mismatches: if sot == issued, label as resolved/match
        is_match = sot == issued
        items.append({
            "id": f"DISC-{i+1:03d}",
            "field": field,
            "domain": domain,
            "severity": "Resolved" if is_match else severity,
            "source_of_truth": sot,
            "source_doc": random.choice(["Binder BND-30001", "ACORD 125", "Rating Worksheet", "Underwriter Memo"]),
            "issued_value": issued,
            "issued_doc": "Declarations Page",
            "note": note,
            "status": "Resolved" if is_match else "Open",
        })
    return items


def generate_agent_log(policy_id):
    base = _now() - timedelta(minutes=5)
    agents = [
        ("Retrieval Agent", "Fetched policy artifact package (4 source docs + issued policy).", 8),
        ("Classification Agent", "Classified documents: Binder, ACORD 125, Rating Worksheet, Declarations.", 14),
        ("Extraction Agent", "Extracted 142 structured data fields across all documents.", 32),
        ("Source-of-Truth Agent", "Assigned authoritative field mapping per LOB ruleset.", 41),
        ("Validation Agent", "Executed 87 validation rules across Header, Coverage, Schedule, Financial.", 78),
        ("Compliance Agent", "Verified state-specific forms, regulatory mandates, and endorsements.", 92),
        ("Exception Agent", "Generated prioritized discrepancy package by severity.", 104),
        ("Resolution Agent", "Recommended remediation actions for each discrepancy.", 118),
        ("Audit Agent", "Persisted validation history and immutable audit record.", 124),
    ]
    log = []
    for i, (name, msg, secs) in enumerate(agents):
        log.append({
            "id": f"AGT-{i+1:02d}",
            "agent": name,
            "status": "Completed",
            "message": msg,
            "timestamp": (base + timedelta(seconds=secs)).isoformat(),
            "duration_ms": (secs - (agents[i-1][2] if i > 0 else 0)) * 1000,
        })
    return log
