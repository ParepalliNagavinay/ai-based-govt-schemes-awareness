"""Add optional scheme image URLs."""
from alembic import op
import sqlalchemy as sa

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None


def upgrade():
    columns = {column["name"] for column in sa.inspect(op.get_bind()).get_columns("schemes")}
    if "image_url" not in columns:
        op.add_column("schemes", sa.Column("image_url", sa.Text(), nullable=True))


def downgrade():
    # Preserve existing URLs, including a column that may predate this migration.
    pass
