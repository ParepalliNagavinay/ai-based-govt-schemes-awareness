# SchemeSaathi

SchemeSaathi is a multilingual government-scheme navigator for Andhra Pradesh and Telangana. The project includes a React/Vite interface, FastAPI API, an idempotent 40-name seed, a local citizen workspace, an indicative rule evaluator, and optional LangChain/Chroma retrieval.

## Project status

The master prompt supplied the 40 names and a few status notes. The referenced `docs/AP_Telangana_Government_Schemes_40.pdf` was not present in the workspace. Consequently, the seed contains provisional categories and placeholder guidance, with no invented amounts, criteria, documents, or application links. All records remain unverified unless a maintainer supplies reviewed evidence. Legacy, proposed, and announced examples retain their supplied distinctions.

The citizen workspace currently stores profile, saved schemes, checklist progress, and chat history in the browser. Account registration, login, password reset, role-based dashboards, and the administrator web interface are not implemented. The application is therefore an academic prototype and is not ready for public deployment with personal accounts. Scheme maintenance is available through the local command described below.

## Run locally

Use Python 3.12 or later. Node.js 20.19+ or 22.12+ is needed for the React build.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
npm.cmd ci --prefix frontend
npm.cmd run build --prefix frontend
.\.venv\Scripts\python.exe -m uvicorn backend.app.main:app --reload
```

Open http://127.0.0.1:8000. FastAPI seeds the local SQLite database on startup. If the frontend has not been built, the server serves a standalone version of the same interface. For frontend development, run the API on port 8000 and `npm.cmd run dev --prefix frontend` in a second terminal.

## PostgreSQL and migrations

Install `requirements-postgres.txt` and set `DATABASE_URL` to your PostgreSQL connection URL. The SQLAlchemy repository supports PostgreSQL URLs and also accepts SQLite URLs for local repository testing.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-postgres.txt
$env:DATABASE_URL = "postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE"
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m backend.app.database.seed_schemes
```

The seed inserts missing slugs only and preserves existing edits. The default SQLite mode uses the Python standard library and does not require SQLAlchemy.

## Review and update records

Read the official notification and confirm the relevant eligibility criteria, documents, current status, application availability, and source before updating a record. Use the existing slug from `GET /api/schemes?limit=100`. Create a UTF-8 JSON array of updates and run

```powershell
.\.venv\Scripts\python.exe -m backend.app.database.manage_schemes updates.json
```

An update has this shape. Replace the descriptive placeholders with reviewed material.

```json
[
  {
    "slug": "ap-ntr-bharosa-pension-scheme",
    "data": {
      "source_title": "Official notification title",
      "source_url": "https://example.gov.in/notification",
      "last_verified": "YYYY-MM-DD",
      "description": "Reviewed description",
      "documents": [],
      "eligibility": [],
      "rules_complete": false
    }
  }
]
```

The example URL is a placeholder and must be replaced. Supported rule operators are `eq`, `gte`, `lte`, `gt`, `lt`, `in`, and `between`. Each rule needs `field`, `operator`, `value`, `label`, and `source`. Rules in the same `group` are combined with AND, and groups are combined with OR. Missing answers and incomplete rules produce a verification result. A record can be marked active only when source and verification details are supplied. Application links are shown only for active records with a verified date and an explicitly available portal.

Optional reviewed translations can be supplied as `translations` with language keys `te` and `hi`, each containing fields such as `description` and `benefits`.

## Optional AI and PDF indexing

Install `requirements-ai.txt` and set `OPENAI_API_KEY` in the environment. `OPENAI_MODEL` is optional. The assistant uses OpenAI embeddings and chat generation, which may incur service charges. The question and retrieved context are sent to the configured provider.

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-ai.txt
.\.venv\Scripts\python.exe -m backend.app.database.index_documents
.\.venv\Scripts\python.exe -m backend.app.database.index_documents --pdf docs/notice.pdf --scheme-id 1 --source-title "Notification title" --source-url "https://example.gov.in/notification" --department "Department name"
```

The first command indexes the current scheme records. The second extracts and indexes a supplied PDF with page references. Indexing does not verify the document. Chroma data is stored under `backend/data/chroma`. Without the dependencies or API key, the assistant reports that it is unavailable.

## Tests

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m unittest discover -s backend/tests -v
npm.cmd run build --prefix frontend
```

The API tests cover seeding, record preservation, search, state filters, pagination, contact submission, and incomplete eligibility evaluation. The SQLAlchemy migration and repository were also checked using SQLite. A live PostgreSQL connection and paid AI generation require your own service credentials.

## Deployment

The repository includes a Dockerfile and a Render blueprint. The blueprint provisions a PostgreSQL database and supplies the connection URL to the web service. Set the optional AI key in the service environment and run indexing after deployment. Chroma files need persistent storage if they must survive service replacement. The account and administrator features listed under Project status remain outstanding.

## Reference material

Place the supplied reference PDF at `docs/AP_Telangana_Government_Schemes_40.pdf` when available. Review its contents against official notifications before using it to populate verified records.
