# Complaint Management System

AI-Powered Customer Complaint Management for Pharmaceutical QMS  
Built with React · Redux · FastAPI · LangGraph · PostgreSQL · Groq

---

## Prerequisites

| Tool | Why | Download |
|---|---|---|
| **Python 3.10+** | Backend runtime | https://www.python.org/downloads/ |
| **Node.js 18+** | Frontend runtime | https://nodejs.org/ |
| **Docker Desktop** | Runs PostgreSQL (no install needed) | https://www.docker.com/products/docker-desktop/ |

---

## Quick Start

### Step 1 — Get a Groq API key (free)

1. Go to https://console.groq.com/
2. Sign up / log in → click **API Keys** → **Create API Key**
3. Copy the key

### Step 2 — Configure backend environment

Copy the example file and fill in your values:

```bat
copy backend\.env.example backend\.env
```

Then open `backend/.env` and set your Groq API key and frontend port:

```
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxx
ALLOWED_ORIGINS=http://localhost:5173
```

### Step 3 — Configure frontend environment

```bat
copy frontend\.env.example frontend\.env.local
```

Then open `frontend/.env.local` and set the backend port:

```
VITE_API_URL=http://localhost:8000/api
```

### Step 4 — Start PostgreSQL

Make sure Docker Desktop is open, then run from the project root:

```bat
docker compose up -d
```

### Step 5 — Install backend dependencies (first time only)

```bat
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### Step 6 — Generate the sample PDF (first time only)

```bat
python generate_sample_pdf.py
```

### Step 7 — Install frontend dependencies (first time only)

```bat
cd ..\frontend
npm install
```

### Step 8 — Start the backend

```bat
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

Backend runs at: http://localhost:8000  
API docs at: http://localhost:8000/docs

### Step 9 — Start the frontend (new terminal)

```bat
cd frontend
npm run dev
```

Frontend runs at: http://localhost:5173

---

## Project Structure

```
complaint-management-system/
├── docker-compose.yml          PostgreSQL container
│
├── backend/
│   ├── .env                    API keys & DB URL (created from .env.example)
│   ├── .env.example            Environment variable template
│   ├── requirements.txt        Python dependencies
│   ├── generate_sample_pdf.py  Creates demo PDF
│   └── app/
│       ├── main.py             FastAPI app entry
│       ├── config.py           Settings (reads .env)
│       ├── database.py         SQLAlchemy engine
│       ├── models/             ORM table definitions
│       ├── schemas/            Pydantic request/response models
│       ├── agents/
│       │   ├── state.py        LangGraph state definition
│       │   ├── prompts.py      All LLM prompts
│       │   └── graph.py        LangGraph StateGraph (5 nodes)
│       └── api/endpoints/
│           ├── chat.py         POST /api/chat
│           ├── upload.py       POST /api/upload
│           └── complaints.py   GET/POST /api/complaints
│
├── frontend/
│   ├── .env.local              Frontend env (created from .env.example)
│   ├── .env.example            Frontend environment variable template
│   └── src/
│       ├── store/              Redux slices (complaint, chat, riskAssessment)
│       ├── services/api.ts     Axios API layer
│       ├── components/
│       │   ├── ComplaintForm/  Left panel (read-only AI-populated form)
│       │   └── CoPilot/        Right panel (upload, chat, risk assessment)
│       └── App.tsx             Two-panel layout
│
└── sample_docs/
    └── sample_complaint.pdf    Metformin Hydrochloride API complaint demo
```

---

## How It Works

### LangGraph Agent Pipeline

```
User input (text / document)
        │
        ▼
 [Classify Intent]  ──────────────────────────────────────────┐
        │                                                      │
   intent=log        intent=edit        intent=extract         │
        │                 │                    │               │
 [Log Complaint]  [Edit Complaint]  [Extract Document]        │
  llama-3.1-8b    llama-3.1-8b      llama-3.1-8b             │
        │                 │                    │               │
        └─────────────────┴────────────────────┘               │
                          │                                    │
                   [Assess Risk]   ← llama-3.3-70b-versatile  │
                          │                                    │
               [Check Completeness]  ← llama-3.1-8b           │
                          │                                    │
                        END                                    │
```

### Three AI Tools

| Tool | Trigger | What it does |
|---|---|---|
| **Log Complaint** | Free-text description | Extracts all form fields + risk assessment |
| **Edit Complaint** | Correction instruction | Updates only mentioned fields, preserves rest |
| **Document Extraction** | PDF/TXT/EML upload | Parses document, populates all fields |

### Bonus Features (auto-included in every response)
- **Complaint Completeness Checker** — shows % complete + missing fields
- **Root Cause Hypothesis** — AI-reasoned probable cause
- **CAPA Recommendation** — Corrective & Preventive Action
- **Complaint Summary** — Executive summary for QA manager

---

## Example Prompts

**Log a complaint:**
> "Apollo Pharmacy reported discolored capsules in Amoxicillin Capsules 500mg, batch BMX24601, expiry March 2027"

**Edit a field:**
> "The batch number is BMX24602 and the affected quantity is 48 capsules"

**Upload a document:**  
Upload `sample_docs/sample_complaint.pdf` using the drag-and-drop area

**Post-extraction edit:**
> "Batch number is CHG260712A and affected quantity is 50kg, 2 HDPE drums"

---

## API Endpoints

| Method | URL | Description |
|---|---|---|
| POST | `/api/chat` | Process natural language complaint input |
| POST | `/api/upload` | Upload and extract PDF/TXT/EML |
| POST | `/api/complaints` | Save complaint to database |
| GET | `/api/complaints` | List all saved complaints |
| GET | `/api/complaints/{id}` | Get a specific complaint |
| GET | `/health` | Health check |
