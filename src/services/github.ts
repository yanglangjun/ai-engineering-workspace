export interface GitHubRepositoryInfo {
  owner: string;
  name: string;
  fullName: string;
  htmlUrl: string;
  defaultBranch: string;
  primaryLanguage: string | null;
  description: string | null;
}

export interface GitHubCommit {
  sha: string;
  message: string;
  date: string;
}

interface GitHubRepositoryResponse {
  name: string;
  full_name: string;
  html_url: string;
  default_branch: string;
  language: string | null;
  description: string | null;
}

interface GitHubCommitResponse {
  sha: string;
  commit: {
    message: string;
    author?: { date?: string };
    committer?: { date?: string };
  };
}

const API_ROOT = "https://api.github.com";

export function parseGitHubRepositoryUrl(input: string): { owner: string; repo: string } {
  const value = input.trim();
  const normalized = value.includes("://") ? value : `https://github.com/${value}`;
  let url: URL;

  try {
    url = new URL(normalized);
  } catch {
    throw new Error("请输入有效的 GitHub 仓库地址，例如 https://github.com/owner/repository");
  }

  if (url.hostname.toLowerCase() !== "github.com") {
    throw new Error("目前只支持 GitHub 仓库地址");
  }

  const segments = url.pathname.split("/").filter(Boolean);
  if (segments.length < 2) {
    throw new Error("仓库地址应包含 owner 和 repository");
  }

  const owner = segments[0];
  const repo = segments[1].replace(/\.git$/i, "");
  if (!owner || !repo) {
    throw new Error("无法从地址中识别仓库所有者和仓库名称");
  }

  return { owner, repo };
}

async function githubGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_ROOT}${path}`, {
    headers: { Accept: "application/vnd.github+json" },
    signal,
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("仓库或分支不存在，或者仓库为私有仓库（当前前端尚未接入 GitHub 授权）");
    }
    if (response.status === 403) {
      throw new Error("GitHub API 请求受限，可能触发未授权访问频率限制，请稍后重试");
    }
    const detail = await response.text().catch(() => "");
    throw new Error(`GitHub 请求失败（HTTP ${response.status}）${detail ? `: ${detail.slice(0, 180)}` : ""}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchGitHubRepository(input: string, signal?: AbortSignal): Promise<GitHubRepositoryInfo> {
  const { owner, repo } = parseGitHubRepositoryUrl(input);
  const data = await githubGet<GitHubRepositoryResponse>(
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
    signal,
  );

  return {
    owner,
    name: data.name,
    fullName: data.full_name,
    htmlUrl: data.html_url,
    defaultBranch: data.default_branch,
    primaryLanguage: data.language,
    description: data.description,
  };
}

export async function fetchGitHubCommits(
  repository: Pick<GitHubRepositoryInfo, "owner" | "name">,
  branch: string,
  signal?: AbortSignal,
): Promise<GitHubCommit[]> {
  const path = `/repos/${encodeURIComponent(repository.owner)}/${encodeURIComponent(repository.name)}/commits?sha=${encodeURIComponent(branch)}&per_page=100`;
  const data = await githubGet<GitHubCommitResponse[]>(path, signal);

  return data
    .map((item) => ({
      sha: item.sha,
      message: item.commit.message.split("\n")[0].trim() || "(无提交说明)",
      date: item.commit.committer?.date ?? item.commit.author?.date ?? "",
    }))
    .sort((a, b) => Date.parse(b.date || "") - Date.parse(a.date || ""));
}
