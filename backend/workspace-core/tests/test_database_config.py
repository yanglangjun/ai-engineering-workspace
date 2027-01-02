import pytest
from sqlalchemy.engine import make_url

from workspace_core.database import DatabaseConfigurationError, resolve_database_url


def test_requires_explicit_workspace_database(monkeypatch):
    monkeypatch.delenv("WORKSPACE_DATABASE_URL", raising=False)
    with pytest.raises(DatabaseConfigurationError, match="must be configured"):
        resolve_database_url()


def test_rejects_qep_or_other_database_name():
    with pytest.raises(DatabaseConfigurationError, match="dedicated"):
        resolve_database_url("postgresql+psycopg://user:pass@localhost:5432/qep")


def test_accepts_dedicated_workspace_database():
    url = resolve_database_url("postgresql+psycopg://user:pass@localhost:5432/ai_engineering_workspace")
    assert url.database == "ai_engineering_workspace"
    assert url.drivername == "postgresql+psycopg"
