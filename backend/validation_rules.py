"""Validation rules library — direct from Policy Checking Scope Document."""

VALIDATION_RULES = {
    "CGL": [
        ("Policy Header", ["Named Insured", "DBA", "FEIN", "Mailing Address", "Policy Number", "Effective Date", "Expiration Date"], "ACORD 125 + Underwriter Approved Binder", "Exact Match"),
        ("Coverage Limits", ["Each Occurrence", "General Aggregate", "Products Aggregate", "Personal & Advertising Injury", "Medical Payments", "Damage to Premises Rented"], "Underwriter Approved Binder", "Limit Match"),
        ("Coverage Structure", ["Occurrence Form", "Claims-Made Form", "Retroactive Date"], "Underwriter Approved Binder", "Form Match"),
        ("Exposure Basis", ["Class Code", "Class Description", "Payroll", "Gross Sales", "Revenue", "Employee Count"], "ACORD 126 + Rating Worksheet", "Exposure Match"),
        ("Premises Information", ["Location Number", "Premises Address", "State"], "ACORD 126 Schedule", "Schedule Match"),
        ("Additional Insureds", ["Additional Insured Names"], "Additional Insured Schedule", "Schedule Match"),
        ("Waiver of Subrogation", ["Waiver Endorsement"], "Waiver of Subrogation Schedule", "Presence Check"),
        ("Primary & Non-Contributory", ["PNC Endorsement"], "Additional Insured Schedule", "Presence Check"),
        ("Premium Components", ["Premium", "Fees", "Taxes", "Broker Fee"], "Rating Worksheet + Binder", "Financial Match"),
        ("Forms Schedule", ["Forms List"], "Carrier Policy Package", "Completeness Check"),
        ("Endorsement Schedule", ["Endorsements"], "Underwriter Approved Binder", "Completeness Check"),
    ],
    "Commercial Auto": [
        ("Policy Header", ["Named Insured", "Mailing Address", "Policy Number", "Effective Date", "Expiration Date"], "ACORD 125 + Underwriter Approved Binder", "Exact Match"),
        ("Liability Coverage", ["CSL", "Liability Limits", "UM/UIM", "PIP", "Medical Payments"], "Underwriter Approved Binder", "Limit Match"),
        ("Coverage Symbols", ["Symbols 1-9"], "Underwriter Approved Binder", "Exact Match"),
        ("Physical Damage", ["Comprehensive", "Collision", "Deductibles"], "Underwriter Approved Binder", "Coverage Match"),
        ("Vehicle Schedule", ["VIN", "Unit Number", "Year", "Make", "Model", "Garaging Address", "Radius", "Vehicle Value"], "Vehicle Schedule", "Schedule Match"),
        ("Driver Schedule", ["Driver Name", "DOB", "License Number", "License State"], "Driver Schedule", "Schedule Match"),
        ("Additional Insureds", ["Additional Insured Names"], "Additional Insured Schedule", "Schedule Match"),
        ("Loss Payees", ["Loss Payee Names"], "Loss Payee Schedule", "Schedule Match"),
        ("Waiver of Subrogation", ["WOS Endorsement"], "Waiver of Subrogation Schedule", "Presence Check"),
        ("Premium Components", ["Premium", "Fees", "Taxes"], "Rating Worksheet + Binder", "Financial Match"),
        ("Forms Schedule", ["Forms List"], "Carrier Policy Package", "Completeness Check"),
    ],
    "Commercial Property": [
        ("Policy Header", ["Named Insured", "Policy Number", "Effective Date", "Expiration Date"], "ACORD 125 + Underwriter Approved Binder", "Exact Match"),
        ("Location Schedule", ["Location Number", "Building Number", "Address"], "Property Schedule / Location Schedule", "Schedule Match"),
        ("Building Characteristics", ["Construction Type", "Occupancy", "Protection Class", "Year Built", "Number of Stories", "Square Footage"], "Property Schedule / Building Schedule", "Schedule Match"),
        ("Property Values", ["Building Value", "Contents Value", "Business Personal Property Value"], "Property Schedule / Building Schedule", "Value Match"),
        ("Coverage Limits", ["Building Limit", "Contents Limit", "Business Income Limit", "Extra Expense Limit"], "Underwriter Approved Binder", "Limit Match"),
        ("Catastrophe Coverages", ["Flood", "Earthquake", "Wind"], "Underwriter Approved Binder", "Coverage Match"),
        ("Deductibles", ["Policy Deductible", "Wind Deductible", "Flood Deductible"], "Underwriter Approved Binder", "Deductible Match"),
        ("Additional Insureds", ["Additional Insured Names"], "Additional Insured Schedule", "Schedule Match"),
        ("Mortgagees", ["Mortgagee Names"], "Mortgagee Schedule", "Schedule Match"),
        ("Loss Payees", ["Loss Payee Names"], "Loss Payee Schedule", "Schedule Match"),
        ("Premium Components", ["Premium", "Fees", "Taxes"], "Rating Worksheet + Binder", "Financial Match"),
        ("Forms Schedule", ["Forms List"], "Carrier Policy Package", "Completeness Check"),
    ],
    "Workers Comp": [
        ("Policy Header", ["Named Insured", "FEIN", "Address", "Policy Number", "Effective Date", "Expiration Date"], "ACORD 130 + Underwriter Approved Binder", "Exact Match"),
        ("State Coverage", ["Covered States"], "WC Class Code & Payroll Worksheet", "Schedule Match"),
        ("Class Code", ["Class Code", "Class Description"], "WC Class Code & Payroll Worksheet", "Schedule Match"),
        ("Payroll", ["Payroll by Class Code"], "WC Class Code & Payroll Worksheet", "Exposure Match"),
        ("Rating Information", ["Manual Rate", "Estimated Premium"], "Rating Worksheet", "Rating Match"),
        ("Experience Modification", ["Experience Mod", "Effective Date"], "NCCI Experience Rating Worksheet", "Value Match"),
        ("Employer Liability Limits", ["EL Each Accident", "EL Disease Policy Limit", "EL Disease Employee Limit"], "Underwriter Approved Binder", "Limit Match"),
        ("Officer Inclusion/Exclusion", ["Included Officers", "Excluded Officers"], "Signed Officer Inclusion/Exclusion Form", "Schedule Match"),
        ("Waiver of Subrogation", ["WOS Endorsement"], "Waiver of Subrogation Schedule", "Presence Check"),
        ("Alternate Employer", ["Alternate Employer Endorsement"], "Alternate Employer Schedule", "Presence Check"),
        ("Voluntary Compensation", ["Voluntary Compensation Endorsement"], "Underwriter Approved Binder", "Presence Check"),
        ("Stop Gap Coverage", ["Stop Gap Endorsement"], "Underwriter Approved Binder", "Presence Check"),
        ("Premium Components", ["Premium", "Taxes", "Fees", "Expense Constant", "Terrorism Premium", "Catastrophe Premium"], "Rating Worksheet", "Financial Match"),
        ("Forms Schedule", ["Forms List"], "Carrier Policy Package", "Completeness Check"),
    ],
}


INTEGRATIONS = [
    {"category": "Agency Management", "systems": ["AIM", "Applied Epic", "Vertafore"], "status": "Connected", "description": "Bi-directional sync of submissions, policies, and clients"},
    {"category": "Document Management", "systems": ["ImageRight", "SharePoint"], "status": "Connected", "description": "Pull source documents and persist validation artifacts"},
    {"category": "Rating Systems", "systems": ["Carrier Rating Platforms"], "status": "Connected", "description": "Retrieve rating worksheets and premium components"},
    {"category": "Accounting Systems", "systems": ["Premium Accounting Platform"], "status": "Connected", "description": "Post premium, fees, and taxes after release"},
    {"category": "Carrier Systems", "systems": ["Carrier Portals"], "status": "Connected", "description": "Fetch issued policies and submit corrections"},
    {"category": "Communication", "systems": ["Outlook", "Shared Mailboxes"], "status": "Connected", "description": "Inbound submissions and outbound notifications"},
]


DECISION_MATRIX = [
    {"critical": "No", "high": "No", "compliance": "No", "outcome": "Auto Clear"},
    {"critical": "No", "high": "Yes", "compliance": "No", "outcome": "Review Required"},
    {"critical": "Yes", "high": "Any", "compliance": "No", "outcome": "Block Release"},
    {"critical": "Any", "high": "Any", "compliance": "Yes", "outcome": "Block Release"},
]


OPERATING_MODEL = {
    "current": {
        "processor": [
            "Retrieve documents",
            "Compare documents",
            "Validate policy",
            "Identify discrepancies",
            "Escalate corrections",
            "Release policy",
        ],
        "platform": [],
    },
    "future": {
        "processor": [
            "Enter Policy Number",
            "Review Exceptions",
            "Release Policy",
        ],
        "platform": [
            "Retrieve documents",
            "Extract data",
            "Determine source of truth",
            "Execute validations",
            "Identify discrepancies",
            "Prioritize exceptions",
            "Generate audit records",
        ],
    },
    "principle": "Human reviews exceptions. AI performs validation.",
}
