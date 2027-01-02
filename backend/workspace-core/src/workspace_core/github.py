"""Read-only GitHub repository inspection."""
from __future__ import annotations

import json
import os
import re
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import Request, urlopen


class GitHubRepositoryError(ValueError):
    pass


def normalize_repository_url(value: str) -> tuple[str, str, str]:
    parsed = urlparse((value or "").strip())
    parts = [part for part in parsed.path.strip("/").removesuffix(".git").split("/") if part]
    if (
        parsed.scheme != "https" or parsed.hostname != "github.com"
        or parsed.username or parsed.password or parsed.query or parsed.fragment
        or len(parts) != 2
        or any(not re.fullmatch(r"[A-Za-z0-9_.-]+", part) or part.startswith(".") for part in parts)
    ):
        raise GitHubRepositoryError("仅支持不含凭据的 GitHub HTTPS 仓库地址，例如 https://github.com/owner/repository")
    owner, name = parts
    return f"https://github.com/{owner}/{name}", owner, name


def _github_json(path: str):
    headers = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "AI-Engineering-Workspace",
    }
    token = os.environ.get("WORKSPACE_GITHUB_TOKEN", "").strip()
    if token:
        headers["Authorization"] = f"Bearer {token}"
    request = Request(f"https://api.github.com{path}", headers=headers)
    try:
        with urlopen(request, timeout=15) as response:
            return json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        if exc.code == 404:
            raise GitHubRepositoryError("仓库或分支不存在，或当前凭据无权访问") from exc
        if exc.code == 403:
            raise GitHubRepositoryError("GitHub API 拒绝访问，请检查访问权限或 API 限流") from exc
        raise GitHubRepositoryError(f"GitHub API 请求失败（HTTP {exc.code}）") from exc
    except (URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise GitHubRepositoryError("暂时无法读取 GitHub 仓库信息") from exc


def inspect_repository(value: str, selected_branch: str | None = None) -> dict:
    normalized, owner, name = normalize_repository_url(value)
    prefix = f"/repos/{owner}/{name}"
    repository = _github_json(prefix)
    default_branch = repository.get("default_branch") or ""
    branches_payload = _github_json(prefix + "/branches?per_page=100")
    branches = [item.get("name", "") for item in branches_payload if item.get("name")]
    branch = selected_branch or default_branch
    if not branch or branch not in branches:
        raise GitHubRepositoryError("所选分支不存在或无法读取")
    branch_data = _github_json(prefix + "/branches/" + branch.replace("/", "%2F"))
    commit = branch_data.get("commit") or {}
    commit_data = commit.get("commit") or {}
    author = commit_data.get("author") or {}
    return {
        "repository_url": normalized,
        "repository_full_name": f"{owner}/{name}",
        "external_repository_id": str(repository.get("id") or ""),
        "description": repository.get("description") or "",
        "default_branch": default_branch,
        "selected_branch": branch,
        "branches": branches,
        "language": repository.get("language"),
        "head_sha": commit.get("sha") or "",
        "head_message": commit_data.get("message") or "",
        "head_author": author.get("name") or "",
        "head_authored_at": author.get("date"),
    }
