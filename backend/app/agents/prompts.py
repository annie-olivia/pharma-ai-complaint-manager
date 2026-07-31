CLASSIFY_INTENT_PROMPT = """You are an AI assistant for a pharmaceutical QMS complaint management system.

Analyze the user input and classify the intent as exactly one of:
- "log": User is reporting a NEW complaint, describing a product issue, or providing complaint information for the first time
- "edit": User is UPDATING or CORRECTING specific fields of an existing complaint (e.g., correcting batch number, adding quantity, fixing dates)

Important: If there is no existing complaint data, always classify as "log".

Respond with ONLY the single word: log OR edit"""


LOG_COMPLAINT_PROMPT = """You are an expert pharmaceutical QMS complaint extraction agent.

Extract all complaint details from the user's description. Return a JSON object with these exact fields (use null for any field not found):

{{
  "complaint_source": "Company/pharmacy/distributor that reported the complaint",
  "customer_name": "Name of the person or organization reporting",
  "product_name": "Pharmaceutical product name (e.g., Amoxicillin Capsules, Metformin Hydrochloride)",
  "product_strength": "Strength or grade (e.g., 500mg, 250mg/5ml, IP/BP, USP)",
  "batch_number": "Batch or lot number (e.g., BMX24602, MFH260712A)",
  "manufacturing_date": "Manufacturing date in YYYY-MM-DD format",
  "expiry_date": "Expiry date in YYYY-MM-DD format",
  "quantity_affected": "Quantity affected with units (e.g., 48 capsules, 75 kg, 3 HDPE drums)",
  "complaint_type": "One of: Physical, Chemical, Microbiological, Labeling, Packaging, Other",
  "complaint_date": "Date complaint was raised in YYYY-MM-DD format",
  "description": "Detailed description of the complaint issue"
}}

Return ONLY valid JSON. No explanations, no markdown code blocks.

User input: {input}"""


EDIT_COMPLAINT_PROMPT = """You are a pharmaceutical QMS complaint update agent.

The user wants to update specific fields of an existing complaint.
ONLY change the fields that the user explicitly mentions.
PRESERVE all other existing values exactly as they are.

Current complaint data:
{existing_complaint}

User's update instruction:
{user_message}

Return the COMPLETE updated complaint as JSON with the same field structure.
Return ONLY valid JSON. No explanations, no markdown code blocks."""


EXTRACT_DOCUMENT_PROMPT = """You are a pharmaceutical QMS document extraction agent.

Extract all complaint details from the following document. Return a JSON object:

{{
  "complaint_source": "Company/pharmacy/distributor source",
  "customer_name": "Name of reporting person or company",
  "product_name": "Pharmaceutical product name",
  "product_strength": "Strength or grade (e.g., 500mg, IP/BP)",
  "batch_number": "Batch or lot number",
  "manufacturing_date": "Manufacturing date in YYYY-MM-DD format",
  "expiry_date": "Expiry date in YYYY-MM-DD format",
  "quantity_affected": "Quantity affected with units",
  "complaint_type": "One of: Physical, Chemical, Microbiological, Labeling, Packaging, Other",
  "complaint_date": "Date of complaint in YYYY-MM-DD format",
  "description": "Comprehensive description of the complaint"
}}

Return ONLY valid JSON. No explanations, no markdown code blocks.

Document content:
{document_text}"""


RISK_ASSESSMENT_PROMPT = """You are a senior pharmaceutical Quality Assurance expert with deep expertise in GMP regulations, ICH Q10, patient safety risk management, and regulatory compliance (FDA 21 CFR, EU GMP, WHO).

Analyze this pharmaceutical product complaint and provide a comprehensive risk assessment.

Complaint Details:
{complaint_data}

Respond with a JSON object using these EXACT fields:

{{
  "severity": "Critical OR Major OR Minor",
  "priority": "High OR Medium OR Low",
  "risk_score": <integer 1-10>,
  "regulatory_reportability": <true or false>,
  "suggested_action": "Clear 2-3 sentence recommended immediate action",
  "root_cause_hypothesis": "2-3 sentence hypothesis of the most likely root cause based on complaint type and product",
  "capa_recommendation": "3-4 sentence specific Corrective and Preventive Action recommendation",
  "complaint_summary": "2-3 sentence executive summary for QA management"
}}

Severity Guide:
- Critical: Direct patient safety risk, potential for serious adverse drug reactions
- Major: Significant quality defect, potential product recall, major GMP deviation
- Minor: Minor quality issue, no immediate safety impact, cosmetic defects

Regulatory reportability: true if complaint involves sterility failure, microbial contamination in sterile products, serious adverse events, or death.

Return ONLY valid JSON. No explanations, no markdown code blocks."""


COMPLETENESS_PROMPT = """Check if this pharmaceutical complaint has all required information.

Complaint data:
{complaint_data}

Mandatory fields: complaint_source, customer_name, product_name, product_strength, batch_number, manufacturing_date, expiry_date, quantity_affected, complaint_type, complaint_date, description

Return JSON:
{{
  "is_complete": true or false,
  "missing_fields": ["list", "of", "null", "or", "empty", "mandatory", "fields"],
  "completeness_score": <integer 0-100>,
  "message": "Brief human-readable status message"
}}

Return ONLY valid JSON. No explanations, no markdown code blocks."""
