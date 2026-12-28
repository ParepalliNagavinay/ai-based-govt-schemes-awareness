# SchemeSaathi functional testing

## Setup

Use Node 22 and Python 3.12 or newer. From the repository root, create and activate a Python virtual environment, then install dependencies.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt -r requirements-dev.txt
Set-Location frontend
npm ci
npx playwright install chromium firefox webkit
Set-Location ..
```

On Linux, install browser system dependencies with `npx playwright install --with-deps chromium firefox webkit` from `frontend`.

## Run tests

```powershell
# From the repository root
python -m pytest --junitxml=backend/test-results/pytest.xml
python -m pytest backend/tests/functional/test_public_features.py -k listing

Set-Location frontend
npm run test:unit
npm run test:e2e
npm run test:e2e -- tests/e2e/portal.spec.ts --project=chromium
npm run test:report
npm run build
Set-Location ..
python scripts/test_summary.py
```

Run the backend and frontend commands in sequence for a combined local run. The summary reads the latest JUnit files. Browser reports are in `frontend/playwright-report`, with screenshots and retry traces in `frontend/test-results`. Backend results and the combined summary are in `backend/test-results`.

## Scope and isolation

The browser suite starts Vite on port 5179 and uses a local fixture that imports the shared UI renderer. Its scheme data and API responses are synthetic. Contact requests never reach an email provider. This suite does not exercise the complete React router or real sign-in.

Pytest uses a temporary SQLite database and mocks contact delivery. It does not connect to Supabase. Existing unittest files remain in the repository; the default pytest configuration selects the new functional suite.

Live authentication, Google sign-in, authorization, Supabase integration, and production service behavior are not verified by these tests. No production URLs or test accounts are needed for the local suite.

## CI

`.github/workflows/automation-tests.yml` runs on pushes, pull requests and manual dispatch. It installs dependencies and browsers, runs functional tests and the production build, and uploads reports. It does not deploy or contact production. No repository secrets are required for this workflow.

## Troubleshooting

- If a browser executable is missing, reinstall the browsers in the same user environment that runs the tests.
- If port 5179 is occupied, stop the other local process before running Playwright.
- If Python cannot import `backend`, run pytest from the repository root using `python -m pytest`.
- If a browser test fails, open the HTML report and inspect its screenshot or retry trace.
- A missing JUnit file is reported as not run in the combined summary.
