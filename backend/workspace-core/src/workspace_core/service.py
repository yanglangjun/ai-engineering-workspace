"""Workspace project and repository application services."""
from __future__ import annotations

from datetime import datetime
from sqlalchemy import select, insert

from workspace_core.database import software_projects, project_repositories, repository_baselines, new_id, utc_now
from workspace_core.github import inspect_repository


class WorkspaceValidationError(ValueError):
    pass


def list_projects(engine) -> list[dict]:
    statement = (
        select(
            software_projects.c.project_id, software_projects.c.name, software_projects.c.description,
            software_projects.c.lifecycle_status, software_projects.c.created_at, software_projects.c.updated_at,
            project_repositories.c.repository_id, project_repositories.c.repository_url,
            project_repositories.c.default_branch, project_repositories.c.primary_language,
            repository_baselines.c.baseline_id, repository_baselines.c.commit_sha,
            repository_baselines.c.branch_name, repository_baselines.c.commit_message,
            repository_baselines.c.commit_author, repository_baselines.c.authored_at,
        )
        .select_from(software_projects.join(project_repositories).outerjoin(
            repository_baselines, repository_baselines.c.repository_id == project_repositories.c.repository_id
        ))
        .order_by(software_projects.c.created_at.desc(), repository_baselines.c.created_at.desc())
    )
    with engine.connect() as connection:
        rows = connection.execute(statement).mappings().all()
    result, seen = [], set()
    for row in rows:
        if row["project_id"] in seen:
            continue
        seen.add(row["project_id"])
        result.append({
            "id": row["project_id"], "name": row["name"], "description": row["description"],
            "lifecycle_status": row["lifecycle_status"],
            "created_at": row["created_at"].isoformat(), "updated_at": row["updated_at"].isoformat(),
            "repository": {"id": row["repository_id"], "url": row["repository_url"],
                           "default_branch": row["default_branch"], "language": row["primary_language"]},
            "baseline": ({
                "id": row["baseline_id"], "commit_sha": row["commit_sha"], "branch": row["branch_name"],
                "message": row["commit_message"], "author": row["commit_author"],
                "authored_at": row["authored_at"].isoformat() if row["authored_at"] else None,
            } if row["baseline_id"] else None),
        })
    return result


def create_project(engine, payload: dict) -> dict:
    name = str(payload.get("name") or "").strip()
    description = str(payload.get("description") or "").strip()
    repository_url = str(payload.get("repository_url") or "").strip()
    branch = str(payload.get("branch") or "").strip()
    if not name or len(name) > 200:
        raise WorkspaceValidationError("项目名称不能为空且不能超过 200 个字符")
    if len(description) > 10000:
        raise WorkspaceValidationError("项目描述不能超过 10000 个字符")
    if not repository_url:
        raise WorkspaceValidationError("GitHub 仓库地址不能为空")
    repository = inspect_repository(repository_url, branch or None)
    expected_head_sha = str(payload.get("expected_head_sha") or "").strip()
    if expected_head_sha and expected_head_sha != repository["head_sha"]:
        raise WorkspaceValidationError("所选分支在识别后发生了变化，请重新识别仓库后再登记")
    if not repository["external_repository_id"] or len(repository["head_sha"]) != 40:
        raise WorkspaceValidationError("GitHub 未返回有效仓库 ID 或 Commit SHA")

    now = utc_now()
    project_id, repository_id, baseline_id = new_id(), new_id(), new_id()
    authored_at = datetime.fromisoformat(repository["head_authored_at"].replace("Z", "+00:00")) if repository["head_authored_at"] else None
    with engine.begin() as connection:
        connection.execute(insert(software_projects).values(
            project_id=project_id, name=name, description=description,
            lifecycle_status="active", created_at=now, updated_at=now,
        ))
        connection.execute(insert(project_repositories).values(
            repository_id=repository_id, project_id=project_id, provider="github",
            external_repository_id=repository["external_repository_id"],
            repository_url=repository["repository_url"], default_branch=repository["default_branch"],
            primary_language=repository["language"], created_at=now,
        ))
        connection.execute(insert(repository_baselines).values(
            baseline_id=baseline_id, repository_id=repository_id,
            commit_sha=repository["head_sha"], branch_name=repository["selected_branch"],
            commit_message=repository["head_message"], commit_author=repository["head_author"],
            authored_at=authored_at, created_at=now,
        ))
    return {
        "id": project_id, "name": name, "description": description, "lifecycle_status": "active",
        "created_at": now.isoformat(), "updated_at": now.isoformat(),
        "repository": {"id": repository_id, "url": repository["repository_url"],
                       "default_branch": repository["default_branch"], "language": repository["language"]},
        "baseline": {"id": baseline_id, "commit_sha": repository["head_sha"],
                     "branch": repository["selected_branch"], "message": repository["head_message"],
                     "author": repository["head_author"], "authored_at": repository["head_authored_at"]},
    }
