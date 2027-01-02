"""PostgreSQL configuration and core schema for Workspace Core."""
from __future__ import annotations

import os
from datetime import datetime, timezone
from uuid import uuid4

from sqlalchemy import Column, DateTime, ForeignKey, MetaData, String, Table, Text, UniqueConstraint, create_engine, text
from sqlalchemy.engine import URL, make_url
from sqlalchemy.exc import ArgumentError

metadata = MetaData()

software_projects = Table(
    "software_projects", metadata,
    Column("project_id", String(36), primary_key=True),
    Column("name", String(200), nullable=False),
    Column("description", Text, nullable=False, default=""),
    Column("lifecycle_status", String(20), nullable=False, default="active"),
    Column("created_at", DateTime(timezone=True), nullable=False),
    Column("updated_at", DateTime(timezone=True), nullable=False),
)

project_repositories = Table(
    "project_repositories", metadata,
    Column("repository_id", String(36), primary_key=True),
    Column("project_id", String(36), ForeignKey("software_projects.project_id", ondelete="CASCADE"), nullable=False),
    Column("provider", String(30), nullable=False),
    Column("external_repository_id", String(100), nullable=False),
    Column("repository_url", Text, nullable=False),
    Column("default_branch", String(255), nullable=False),
    Column("primary_language", String(100)),
    Column("created_at", DateTime(timezone=True), nullable=False),
    UniqueConstraint("project_id", "provider", "external_repository_id", name="uq_project_repository_external"),
)

repository_baselines = Table(
    "repository_baselines", metadata,
    Column("baseline_id", String(36), primary_key=True),
    Column("repository_id", String(36), ForeignKey("project_repositories.repository_id", ondelete="RESTRICT"), nullable=False),
    Column("commit_sha", String(40), nullable=False),
    Column("branch_name", String(255), nullable=False),
    Column("commit_message", Text, nullable=False, default=""),
    Column("commit_author", String(255)),
    Column("authored_at", DateTime(timezone=True)),
    Column("created_at", DateTime(timezone=True), nullable=False),
    UniqueConstraint("repository_id", "commit_sha", name="uq_repository_baseline_commit"),
)


class DatabaseConfigurationError(ValueError):
    pass


def resolve_database_url(value: str | URL | None = None) -> URL:
    raw = value if value is not None else os.environ.get("WORKSPACE_DATABASE_URL")
    if raw is None or not str(raw).strip():
        raise DatabaseConfigurationError("WORKSPACE_DATABASE_URL must be configured")
    try:
        url = raw if isinstance(raw, URL) else make_url(str(raw).strip())
    except (ArgumentError, TypeError, ValueError) as exc:
        raise DatabaseConfigurationError("WORKSPACE_DATABASE_URL is invalid") from exc
    if url.drivername != "postgresql+psycopg":
        raise DatabaseConfigurationError("Workspace Core requires postgresql+psycopg")
    if not url.host or url.database != "ai_engineering_workspace":
        raise DatabaseConfigurationError("WORKSPACE_DATABASE_URL must point to the dedicated ai_engineering_workspace database")
    return url


def create_database_engine():
    return create_engine(resolve_database_url(), pool_pre_ping=True)


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def new_id() -> str:
    return str(uuid4())


def check_database(engine) -> None:
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
