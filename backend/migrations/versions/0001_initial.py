"""Initial scheme repository."""
from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    op.create_table("scheme_categories", sa.Column("name", sa.String(100), primary_key=True))
    op.create_table("schemes",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(300), nullable=False),
        sa.Column("slug", sa.String(350), nullable=False, unique=True),
        sa.Column("state", sa.String(100), nullable=False),
        sa.Column("category", sa.String(100), sa.ForeignKey("scheme_categories.name"), nullable=False),
        sa.Column("status", sa.String(100), nullable=False),
        sa.Column("data", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False))
    op.create_index("ix_schemes_state", "schemes", ["state"])
    op.create_table("eligibility_rules", sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("scheme_id", sa.Integer(), sa.ForeignKey("schemes.id"), nullable=False),
        sa.Column("field", sa.String(100), nullable=False),
        sa.Column("operator", sa.String(20), nullable=False),
        sa.Column("value", sa.JSON(), nullable=False),
        sa.Column("source", sa.Text(), nullable=False),
        sa.Column("label", sa.Text(), nullable=False),
        sa.Column("group_name", sa.String(100), nullable=False))
    op.create_index("ix_eligibility_rules_scheme_id", "eligibility_rules", ["scheme_id"])
    op.create_table("scheme_sources", sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("scheme_id", sa.Integer(), sa.ForeignKey("schemes.id"), nullable=False),
        sa.Column("title", sa.Text(), nullable=False), sa.Column("url", sa.Text()),
        sa.Column("verified_date", sa.String(30)))
    op.create_index("ix_scheme_sources_scheme_id", "scheme_sources", ["scheme_id"])
    op.create_table("documents", sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("scheme_id", sa.Integer(), sa.ForeignKey("schemes.id"), nullable=False),
        sa.Column("title", sa.Text(), nullable=False), sa.Column("path", sa.Text(), nullable=False),
        sa.Column("status", sa.String(50), nullable=False))
    op.create_index("ix_documents_scheme_id", "documents", ["scheme_id"])
    op.create_table("contact_messages", sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("name", sa.String(100), nullable=False), sa.Column("email", sa.String(254), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False))

def downgrade():
    for name in ["contact_messages", "documents", "scheme_sources", "eligibility_rules", "schemes", "scheme_categories"]:
        op.drop_table(name)
