"""Small local HTTP API for Workspace Core."""
from __future__ import annotations

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from urllib.parse import parse_qs, urlparse

from workspace_core.database import create_database_engine, check_database
from workspace_core.github import GitHubRepositoryError, inspect_repository
from workspace_core.service import WorkspaceValidationError, create_project, list_projects

MAX_BODY = 1_000_000


class Handler(BaseHTTPRequestHandler):
    server_version = "WorkspaceCore/0.1"

    def _send(self, status: int, payload: dict):
        body = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _body(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > MAX_BODY:
            raise WorkspaceValidationError("请求体为空或超过大小限制")
        value = json.loads(self.rfile.read(length).decode("utf-8"))
        if not isinstance(value, dict):
            raise WorkspaceValidationError("请求体必须是 JSON 对象")
        return value

    def do_GET(self):
        parsed = urlparse(self.path)
        try:
            if parsed.path == "/health":
                with self.server.engine.connect() as connection:
                    connection.exec_driver_sql("SELECT 1")
                return self._send(200, {"status": "ok", "service": "workspace-core"})
            if parsed.path == "/api/workspace/projects":
                return self._send(200, {"projects": list_projects(self.server.engine)})
            if parsed.path == "/api/workspace/github/inspect":
                query = parse_qs(parsed.query)
                return self._send(200, inspect_repository((query.get("url") or [""])[0], (query.get("branch") or [None])[0]))
            return self._send(404, {"error": {"code": "not_found", "message": "接口不存在"}})
        except (GitHubRepositoryError, WorkspaceValidationError) as exc:
            return self._send(400, {"error": {"code": "invalid_request", "message": str(exc)}})
        except Exception:
            return self._send(500, {"error": {"code": "internal_error", "message": "Workspace Core 暂时无法处理请求"}})

    def do_POST(self):
        if urlparse(self.path).path != "/api/workspace/projects":
            return self._send(404, {"error": {"code": "not_found", "message": "接口不存在"}})
        try:
            return self._send(201, {"project": create_project(self.server.engine, self._body())})
        except (json.JSONDecodeError, UnicodeDecodeError, GitHubRepositoryError, WorkspaceValidationError) as exc:
            return self._send(400, {"error": {"code": "invalid_request", "message": str(exc)}})
        except Exception:
            return self._send(500, {"error": {"code": "internal_error", "message": "项目登记失败；请检查数据库连接和服务日志"}})

    def log_message(self, fmt, *args):
        print("workspace-core:", fmt % args)


def main():
    engine = create_database_engine()
    check_database(engine)
    host = os.environ.get("WORKSPACE_HOST", "127.0.0.1")
    port = int(os.environ.get("WORKSPACE_PORT", "8770"))
    server = ThreadingHTTPServer((host, port), Handler)
    server.engine = engine
    print(f"Workspace Core listening on http://{host}:{port}")
    server.serve_forever()


if __name__ == "__main__":
    main()
