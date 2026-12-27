# SchemeSaathi content and metric audit

## Scope and status

Read-only inspection of application source, local SQLite schema and aggregate scheme fields, seed and migration definitions, AI indexing and response paths, frontend routes, test fixtures, and configuration variable names. No application code, database rows, migrations or cloud resources were changed during this audit.

The local database is `backend/data/schemesaathi.sqlite3`. It contains 40 schemes, 20 per state, across 14 categories. Status counts are 33 Needs Verification, 4 Legacy / Historical, 2 Proposed / Commitment and 1 Announced. All 40 descriptions and benefits match the seed's placeholder wording. Zero have a source URL, last-verified date, completed rules, eligibility rules, documents or application availability.

The connected Supabase dashboard's `public.schemes` grid showed 0 records during the read-only inspection. Visible columns included UUID `id`, `scheme_name`, `scheme_code`, `description` and `state`. This differs from the local repository's integer IDs and `name` field. The grid did not establish the complete remote schema or which repository the deployed backend uses. Deployed configuration and live account behavior remain unverified.

## Content classification

| Classification | Location and evidence | Affected areas |
|---|---|---|
| Confirmed demo / placeholder content | `backend/app/database/seed_schemes.py:78–86` generates descriptions referring to the project reference, generic benefits and procedure text, empty rules/documents, and a project-prompt source title. Local `schemes.data` contains these placeholders in all 40 rows. These are placeholders, not verified benefit statements. | Directory cards, details, eligibility, recommendations and AI context |
| Legitimate educational content | `frontend/src/app.js:157–165` contains navigation guidance and FAQs. `backend/app/main.py:92–151` implements rule evaluation and explicit incomplete outcomes. Static UI labels, language translations and category navigation are intentional presentation content. | How It Works, help and eligibility |
| Test-only mock data | `frontend/tests/admin-preview/auth.js` and `supabase.js` explicitly return Test Owner, example.test accounts and fixed overview counts. `frontend/tests/auth-ui.test.mjs` uses stubbed auth and example accounts. `backend/tests/test_api.py` uses temporary SQLite and fixed assertions. | Test previews and test runs |
| Unverified, requires review | `backend/app/database/seed_schemes.py:11–54` lists scheme names and categories from the project brief, including historical/proposed entries. Local records lack official source URLs and dates. Names and statuses have not been independently verified. | All scheme-facing views |
| Unverified, requires review | `backend/app/database/index_documents.py` can index scheme descriptions and benefits from the repository. `backend/app/ai.py:27–58` retrieves passages and supplies selected records to the model. Indexing placeholder records would carry them into answers. The local Chroma directory was absent at inspection. | AI assistant and source passages |
| Unverified, requires review | `frontend/src/app.js:137–155` has a curated category menu and fixed homepage feature labels. The menu is a display choice and does not represent a live category total. `frontend/src/app.js:95` includes legacy prototype wording in auth copy. | Homepage categories and auth copy |

The scheme names themselves are not classified as fabricated. No official programme facts were verified against external publications during this audit.

## Dashboard and displayed metrics

| Display | Actual source | Notes |
|---|---|---|
| Citizen total schemes | `frontend/src/app.js:298`, `GET /api/stats` in `backend/app/main.py:46–50` | Length of `all_schemes()` |
| Citizen Andhra Pradesh / Telangana counts | Same stats response, grouped by exact state | Counts reflect repository rows, including unverified and legacy entries |
| Citizen saved schemes | `frontend/src/app.js:38–42,298` | Length of `ss_saved` in browser localStorage |
| Citizen eligibility checks | `frontend/src/app.js:298` | Number of keys in browser-local `ss_checks`; not a server account total |
| Directory result count / pagination | `frontend/src/app.js:209`, `backend/app/main.py:55–76` | Filtered API total, page and limit |
| Document checklist progress | `frontend/src/app.js:313,567` | Browser-local `ss_checklist` entries marked Available against document arrays |
| Finder result count | `frontend/src/app.js:322` | Length of recommendation response, not confirmed eligibility |
| Admin registered users | `frontend/src/components/AdminWorkspace.jsx:277,298`; `docs/admin-management.sql:194–208` | `admin_overview.users` counts `auth.users` |
| Admin administrators / approved admins | Same component and SQL | Both count approved rows in `public.admin_access`, so the two cards duplicate the same measure |
| Admin pending / rejected requests | Same component and SQL | Counts of pending / rejected `public.admin_access` rows |
| Registration chart | `AdminWorkspace.jsx:305`; SQL lines 207–209 | Daily `auth.users.created_at` counts for the last 30 days; days with no rows are absent |
| Admin requests chart | `AdminWorkspace.jsx:306`; SQL lines 210–211 | Grouped `public.admin_access.status` counts |
| Admin total schemes / state cards and state distribution | `AdminWorkspace.jsx:302–307` | Length and state counts from paginated `/api/schemes` results |
| Admin notification badge | `AdminWorkspace.jsx:284,362` | Unread items returned by `my_admin_notifications` |
| Admin pending navigation badge | `AdminWorkspace.jsx:285` | Pending items returned by `admin_directory` |
| Directory page count / chart bar scaling | `AdminWorkspace.jsx:118,136` | Filtered row count divided by 10; maximum chart count for rendering |
| Legacy admin reports | `frontend/src/app.js:461`, `backend/app/main.py:198–206` | API counts from schemes; current main admin routes use AdminWorkspace |

## Data architecture

Local SQLite has `schemes` and `contact_messages`. PostgreSQL migration `backend/migrations/versions/0001_initial.py` defines `scheme_categories`, `schemes`, `eligibility_rules`, `scheme_sources`, `documents` and `contact_messages`. Migration `0002_scheme_image_url.py` adds the optional image URL. `backend/app/database/sqlalchemy_store.py:98–110` reads the PostgreSQL scheme data when configured. The local and remote schemas may differ.

`backend/app/main.py:27–40` initializes the repository at startup. `seed_schemes.py:90–104` inserts missing seed slugs, and the PostgreSQL initializer also inserts missing slugs. Existing records are preserved by the seed path. A startup can still add missing seed records. Do not run the application against production merely to inspect data.

The frontend uses Supabase integration in `frontend/src/context/AuthContext.jsx` and `frontend/src/lib/supabaseClient.js`. No Clerk references were found in frontend application source or backend application source. This is an inventory observation only. Live identity mapping, authorization and database policy behavior were not tested.

The AI path requires optional LangChain/Chroma dependencies and an OpenAI key. Local configuration contained no Chroma directory at inspection. Configuration was inspected by variable name only. No secret values are included here. AI service availability and remote indexed content remain unverified.

## Proposed non-destructive follow-up

1. Keep the 40 names and statuses for review. Clearly label placeholder descriptions and benefits as awaiting official verification. Avoid replacing them with invented facts.
2. Obtain official source material before publishing factual scheme details or indexing them as verified content.
3. Distinguish loading, unavailable, empty and genuine zero states in metric displays. Preserve source labels for browser-local counts and avoid duplicate admin metrics.
4. Add isolated tests for empty responses and API failures using temporary fixtures. Run applicable frontend and backend tests and a production build in a non-production environment.

No production records or migrations are proposed for deletion. Any production content edits require explicit approval. Security configuration and authorization enforcement are outside this audit's scope and remain unverified.
