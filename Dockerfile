FROM node:24-slim AS frontend
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt requirements-postgres.txt requirements-ai.txt ./
RUN pip install --no-cache-dir -r requirements-postgres.txt -r requirements-ai.txt
COPY backend/ ./backend/
COPY alembic.ini ./
COPY frontend/public/ ./frontend/public/
COPY frontend/src/ ./frontend/src/
COPY --from=frontend /app/frontend/dist/ ./frontend/dist/
CMD ["sh", "-c", "python -m alembic upgrade head && python -m uvicorn backend.app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
