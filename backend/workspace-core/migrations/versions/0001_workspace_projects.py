"""Create Workspace project, repository, and baseline tables."""
from alembic import op
import sqlalchemy as sa

revision = "0001_workspace_projects"
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "software_projects",
        sa.Column("project_id", sa.String(36), primary_key=True),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("lifecycle_status", sa.String(20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_table(
        "project_repositories",
        sa.Column("repository_id", sa.String(36), primary_key=True),
        sa.Column("project_id", sa.String(36), sa.ForeignKey("software_projects.project_id", ondelete="CASCADE"), nullable=False),
        sa.Column("provider", sa.String(30), nullable=False),
        sa.Column("external_repository_id", sa.String(100), nullable=False),
        sa.Column("repository_url", sa.Text(), nullable=False),
        sa.Column("default_branch", sa.String(255), nullable=False),
        sa.Column("primary_language", sa.String(100)),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("project_id", "provider", "external_repository_id", name="uq_project_repository_external"),
    )
    op.create_table(
        "repository_baselines",
        sa.Column("baseline_id", sa.String(36), primary_key=True),
        sa.Column("repository_id", sa.String(36), sa.ForeignKey("project_repositories.repository_id", ondelete="RESTRICT"), nullable=False),
        sa.Column("commit_sha", sa.String(40), nullable=False),
        sa.Column("branch_name", sa.String(255), nullable=False),
        sa.Column("commit_message", sa.Text(), nullable=False),
        sa.Column("commit_author", sa.String(255)),
        sa.Column("authored_at", sa.DateTime(timezone=True)),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("repository_id", "commit_sha", name="uq_repository_baseline_commit"),
    )


def downgrade():
    op.drop_table("repository_baselines")
    op.drop_table("project_repositories")
    op.drop_table("software_projects")
