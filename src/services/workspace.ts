export interface WorkspaceRepositoryInspection {
  repository_url: string;
  repository_full_name: string;
  external_repository_id: string;
  description: string;
  default_branch: string;
  selected_branch: string;
  branches: string[];
  language: string | null;
  head_sha: string;
  head_message: string;
  head_author: string;
  head_authored_at: string | null;
}

export interface WorkspaceProject {
  id: string;
  name: string;
  description: string;
  lifecycle_status: string;
  created_at: string;
  updated_at: string;
  repository: { id: string; url: string; default_branch: string; language: string | null };
  baseline: { id: string; commit_sha: string; branch: string; message: string; author: string; authored_at: string | null } | null;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: { ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers },
    });
  } catch {
    throw new Error("无法连接 Workspace Core。请确认后端已在 127.0.0.1:8770 启动。");
  }
  const payload = await response.json().catch(() => ({})) as { error?: { message?: string } } & Record<string, unknown>;
  if (!response.ok) throw new Error(payload.error?.message || `Workspace Core 请求失败（HTTP ${response.status}）`);
  return payload as T;
}

export async function inspectWorkspaceRepository(repositoryUrl: string, branch?: string) {
  const query = new URLSearchParams({ url: repositoryUrl.trim() });
  if (branch) query.set("branch", branch);
  return request<WorkspaceRepositoryInspection>(`/api/workspace/github/inspect?${query.toString()}`);
}

export async function fetchWorkspaceProjects() {
  const result = await request<{ projects: WorkspaceProject[] }>("/api/workspace/projects");
  return result.projects;
}

export async function createWorkspaceProject(input: { name: string; description: string; repository_url: string; branch: string; expected_head_sha: string }) {
  const result = await request<{ project: WorkspaceProject }>("/api/workspace/projects", {
    method: "POST", body: JSON.stringify(input),
  });
  return result.project;
}
