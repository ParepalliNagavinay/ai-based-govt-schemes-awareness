"""PostgreSQL-capable repository. SQLAlchemy is an optional dependency."""
import os
from functools import lru_cache
from datetime import datetime

from sqlalchemy import (Boolean, DateTime, ForeignKey, Integer, JSON, String,
                        Text, create_engine, func, select, inspect, text)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship, Session

class Base(DeclarativeBase):
    pass

class Category(Base):
    __tablename__ = "scheme_categories"
    name: Mapped[str] = mapped_column(String(100), primary_key=True)

class Scheme(Base):
    __tablename__ = "schemes"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(300))
    slug: Mapped[str] = mapped_column(String(350), unique=True)
    state: Mapped[str] = mapped_column(String(100), index=True)
    category: Mapped[str] = mapped_column(ForeignKey("scheme_categories.name"))
    status: Mapped[str] = mapped_column(String(100))
    data: Mapped[dict] = mapped_column(JSON)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    rules: Mapped[list["EligibilityRule"]] = relationship(back_populates="scheme", cascade="all, delete-orphan")

class EligibilityRule(Base):
    __tablename__ = "eligibility_rules"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    scheme_id: Mapped[int] = mapped_column(ForeignKey("schemes.id"), index=True)
    field: Mapped[str] = mapped_column(String(100))
    operator: Mapped[str] = mapped_column(String(20))
    value: Mapped[dict] = mapped_column(JSON)
    source: Mapped[str] = mapped_column(Text)
    label: Mapped[str] = mapped_column(Text)
    group_name: Mapped[str] = mapped_column(String(100), default="default")
    scheme: Mapped[Scheme] = relationship(back_populates="rules")

class SchemeSource(Base):
    __tablename__ = "scheme_sources"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    scheme_id: Mapped[int] = mapped_column(ForeignKey("schemes.id"), index=True)
    title: Mapped[str] = mapped_column(Text)
    url: Mapped[str | None] = mapped_column(Text)
    verified_date: Mapped[str | None] = mapped_column(String(30))

class Document(Base):
    __tablename__ = "documents"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    scheme_id: Mapped[int] = mapped_column(ForeignKey("schemes.id"), index=True)
    title: Mapped[str] = mapped_column(Text)
    path: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(50), default="Unverified")

class ContactMessage(Base):
    __tablename__ = "contact_messages"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(254))
    message: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

@lru_cache
def engine():
    return create_engine(database_url())

def database_url():
    url = os.environ["DATABASE_URL"]
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url[len("postgresql://"):]
    return url

def initialize_store():
    from .seed_schemes import seed_records
    Base.metadata.create_all(engine())
    counts = {"inserted": 0, "existing": 0}
    with Session(engine()) as session, session.begin():
        categories = set(session.scalars(select(Category.name)))
        slugs = set(session.scalars(select(Scheme.slug)))
        for record in seed_records():
            if record["slug"] in slugs:
                counts["existing"] += 1
                continue
            if record["category"] not in categories:
                session.add(Category(name=record["category"]))
                session.flush()
                categories.add(record["category"])
            session.add(Scheme(**record))
            slugs.add(record["slug"])
            counts["inserted"] += 1
    return counts

def list_schemes():
    with Session(engine()) as session:
        results = []
        columns = {column["name"] for column in inspect(session.connection()).get_columns("schemes")}
        images = dict(session.execute(text("SELECT id, image_url FROM schemes")).all()) if "image_url" in columns else {}
        for s in session.scalars(select(Scheme).order_by(Scheme.id)):
            data = dict(s.data)
            if s.rules:
                data["eligibility"] = [{"field": r.field, "operator": r.operator, "value": r.value["value"],
                    "source": r.source, "label": r.label, "group": r.group_name} for r in s.rules]
            results.append({**data, "image_url": images.get(s.id), "id": s.id, "name": s.name, "slug": s.slug, "state": s.state,
                "category": s.category, "status": s.status, "created_at": s.created_at.isoformat(),
                "updated_at": s.updated_at.isoformat()})
        return results

def save_contact(body):
    with Session(engine()) as session, session.begin():
        session.add(ContactMessage(name=body.name, email=body.email, message=body.message))

def update_record(slug, patch):
    with Session(engine()) as session, session.begin():
        scheme = session.scalar(select(Scheme).where(Scheme.slug == slug))
        if not scheme:
            raise ValueError("Unknown scheme slug")
        data = dict(scheme.data)
        data.update(patch.get("data", {}))
        scheme.data = data
        if "name" in patch: scheme.name = patch["name"]
        if "status" in patch: scheme.status = patch["status"]
        if "source_url" in patch.get("data", {}):
            session.query(SchemeSource).filter_by(scheme_id=scheme.id).delete()
            session.add(SchemeSource(scheme_id=scheme.id, title=data.get("source_title") or "Source",
                url=data.get("source_url"), verified_date=data.get("last_verified")))
        if "eligibility" in patch.get("data", {}):
            scheme.rules.clear()
            for r in data["eligibility"]:
                scheme.rules.append(EligibilityRule(field=r["field"], operator=r["operator"],
                    value={"value": r["value"]}, source=r["source"], label=r["label"],
                    group_name=r.get("group", "default")))
