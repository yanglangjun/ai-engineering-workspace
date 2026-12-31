export interface QepProjectRecord {
  id: string;
  name: string;
  repository_url?: string | null;
  default_branch?: string | null;
  test_branch?: string | null;
  language?: string | null;
  framework?: string | null;
  notes?: string | null;
  created_at?: string;
}

export interface ProjectInspection {
  repository_url: string;
  branches: string[];
  default_branch: string;
  selected_branch: string;
  language: string | null;
  framework: string | null;
}

export interface ProjectCommit {
  sha: string;
  short_sha: string;
  message: string;
  author: string;
  authored_at: string;
  parents: string[];
}

export interface ClaudeTestTask {
  task_id: string;
  created_at: string;
  status: string;
  repository_url: string;
  branch: string;
  target_commit_sha: string;
  prompt_sha256: string;
}

export interface ClaudeTestTaskStatus {
  task_id: string;
  status: string;
  latest_event: {
    status: string;
    occurred_at: string;
    details: Record<string, unknown>;
  } | null;
  report: {
    execution_status?: string;
    test_verdict?: string;
    verdict?: string;
    summary?: string;
    findings?: Array<{ severity?: string; title?: string; detail?: string }>;
    evidence?: Array<{ file?: string; detail?: string }>;
  } | null;
  task: {
    repository_url: string;
    branch: string;
    target_commit_sha: string;
    prompt_sha256: string;
    created_at: string;
  } | null;
  verification_id: string | null;
  project_id: string | null;
}

export interface IndependentVerification {
  verification_id: string;
  task_id: string;
  created_at: string;
  updated_at: string;
  task_status: string;
  verdict?: string | null;
  target_commit_sha: string;
  human_decision?: string | null;
  summary?: string | null;
}

async function qepRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new Error("无法连接 QEP 本地服务。请确认 QEP 已在 127.0.0.1:8765 启动，并检查工作台的本地 API 代理配置。");
  }

  const payload = await response.json().catch(() => ({})) as {
    error?: { code?: string; message?: string };
  } & Record<string, unknown>;

  if (!response.ok) {
    throw new Error(payload.error?.message || `QEP 请求失败（HTTP ${response.status}）`);
  }
  return payload as T;
}

function repositoryIdentity(repositoryUrl: string) {
  try {
    const parsed = new URL(repositoryUrl);
    const segments = parsed.pathname.replace(/\.git\/?$/, "").split("/").filter(Boolean);
    if (segments.length < 2) return { owner: "", repositoryName: "", repositoryFullName: "" };
    const owner = segments[0];
    const repositoryName = segments[1];
    return { owner, repositoryName, repositoryFullName: `${owner}/${repositoryName}` };
  } catch {
    return { owner: "", repositoryName: "", repositoryFullName: "" };
  }
}

export function toWorkspaceProject(record: QepProjectRecord) {
  const repositoryUrl = record.repository_url || "";
  return {
    id: record.id,
    name: record.name,
    repositoryUrl,
    ...repositoryIdentity(repositoryUrl),
    defaultBranch: record.test_branch || record.default_branch || "",
    primaryLanguage: record.language || "未识别",
    description: record.notes || record.framework || "",
    createdAt: record.created_at || new Date(0).toISOString(),
    updatedAt: record.created_at || new Date(0).toISOString(),
  };
}

export async function fetchProjects() {
  const result = await qepRequest<{ projects: QepProjectRecord[] }>("/api/projects");
  return result.projects
    .filter((project) => Boolean(project.repository_url))
    .map(toWorkspaceProject);
}

function normalizeGitHubRepositoryUrl(value: string) {
  let parsed: URL;
  try {
    parsed = new URL(value.trim());
  } catch {
    throw new Error("请输入有效的 GitHub 仓库 HTTPS 地址");
  }
  const segments = parsed.pathname.replace(/\.git\/?$/, "").split("/").filter(Boolean);
  if (parsed.protocol !== "https:" || parsed.hostname.toLowerCase() !== "github.com"
      || parsed.username || parsed.password || parsed.search || parsed.hash
      || segments.length !== 2 || !segments.every((part) => /^[A-Za-z0-9_.-]+$/.test(part))) {
    throw new Error("仅支持不含凭据的 GitHub HTTPS 仓库地址，例如 https://github.com/owner/repository");
  }
  return `https://github.com/${segments[0]}/${segments[1]}${parsed.pathname.endsWith(".git") ? ".git" : ""}`;
}

export async function inspectRepository(repositoryUrl: string, branch?: string) {
  const normalizedUrl = normalizeGitHubRepositoryUrl(repositoryUrl);
  const query = new URLSearchParams({ url: normalizedUrl });
  if (branch) query.set("branch", branch);
  return qepRequest<ProjectInspection>(`/api/git/inspect?${query.toString()}`);
}

export async function createProject(input: {
  name: string;
  repositoryUrl: string;
  branch: string;
  notes: string;
}) {
  const result = await qepRequest<{ project: QepProjectRecord }>("/api/projects/clone", {
    method: "POST",
    body: JSON.stringify({
      name: input.name,
      repository_url: normalizeGitHubRepositoryUrl(input.repositoryUrl),
      branch: input.branch,
      notes: input.notes,
    }),
  });
  return toWorkspaceProject(result.project);
}

export async function updateProject(input: {
  id: string;
  name: string;
  language: string;
  notes: string;
  branch: string;
}) {
  const result = await qepRequest<{ project: QepProjectRecord }>(`/api/projects/${encodeURIComponent(input.id)}`, {
    method: "PUT",
    body: JSON.stringify({
      name: input.name,
      language: input.language === "未识别" ? null : input.language,
      notes: input.notes,
      test_branch: input.branch,
    }),
  });
  return toWorkspaceProject(result.project);
}

export async function deleteProject(id: string) {
  await qepRequest<{ deleted_project: QepProjectRecord; working_copy_preserved: boolean }>(
    `/api/projects/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}

export async function fetchProjectCommits(projectId: string) {
  const result = await qepRequest<{ revisions: ProjectCommit[] }>(
    `/api/projects/${encodeURIComponent(projectId)}/revisions?limit=100&refresh=1`,
  );
  return result.revisions
    .map((item) => ({
      sha: item.sha,
      message: item.message || "(无提交说明)",
      date: item.authored_at,
      author: item.author,
    }))
    .sort((a, b) => Date.parse(b.date || "") - Date.parse(a.date || ""));
}

export async function createClaudeTestTask(input: {
  repository_url: string;
  branch: string;
  target_commit_sha: string;
  acceptance_prompt: string;
}) {
  const result = await qepRequest<{ task: ClaudeTestTask }>("/api/claude-test-tasks", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return result.task;
}

export async function fetchClaudeTestTask(taskId: string) {
  return qepRequest<ClaudeTestTaskStatus>(`/api/claude-test-tasks/${encodeURIComponent(taskId)}`);
}

export async function fetchIndependentVerifications(projectId: string) {
  const result = await qepRequest<{ verifications: IndependentVerification[]; sync_warnings: string[] }>(
    `/api/projects/${encodeURIComponent(projectId)}/independent-verifications`,
  );
  return result;
}
