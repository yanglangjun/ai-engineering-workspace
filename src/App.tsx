import { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import {
  createClaudeTestTask,
  createProject,
  deleteProject as deleteQepProject,
  fetchClaudeTestTask,
  fetchIndependentVerifications,
  fetchProjectCommits,
  fetchProjects,
  inspectRepository,
  updateProject,
  type ClaudeTestTaskStatus,
  type IndependentVerification,
} from "./services/qep";
import type { Project } from "./types/project";
import WorkspaceProjects from "./modules/projects/WorkspaceProjects";

const CHATGPT_URL = "https://chatgpt.com/";
const QEP_URL = "https://github.com/yanglangjun/quality-engineering-platform";

const navigation = [
  { to: "/", label: "研发概览", icon: "◫", end: true },
  { to: "/workspace-projects", label: "软件项目", icon: "▦" },
  { to: "/projects", label: "测试项目", icon: "◇" },
  { to: "/quality", label: "测试与质量", icon: "◇" },
  { to: "/collaboration", label: "研发协作", icon: "⌘" },
];

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <header className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></header>;
}

function Overview({ projectCount, serviceReady }: { projectCount: number; serviceReady: boolean }) {
  return <>
    <PageHeading eyebrow="WORKSPACE / OVERVIEW" title="让一个人成为一支研发团队" description="统一管理项目、研发协作、测试验证与交付决策。ChatGPT 负责设计和开发，质量平台负责验证与证据。" />
    <section className="welcome">
      <div><span className="welcome-label">PRIMARY AI WORKSPACE</span><h2>继续与 ChatGPT 协作</h2><p>在 ChatGPT 网页中开展需求分析、架构设计、编码和修复。通过项目启动包把工作台中的项目上下文带入新会话。</p></div>
      <a className="primary-button" href={CHATGPT_URL} target="_blank" rel="noopener noreferrer">打开 ChatGPT <span aria-hidden="true">↗</span></a>
    </section>
    <section className="section-block"><div className="section-title"><div><span className="eyebrow">ENGINEERING FLOW</span><h2>研发工作流</h2></div><span className="muted">人负责决策 · AI 提供能力 · 软件组织协作</span></div>
      <div className="flow-grid">
        <article className="flow-card"><span className="flow-number">01</span><h3>需求与设计</h3><p>梳理目标、约束、架构与验收标准。</p><span className="flow-owner">ChatGPT Web</span></article>
        <article className="flow-card"><span className="flow-number">02</span><h3>开发与提交</h3><p>实现功能、修复问题，保留 Git 变更记录。</p><span className="flow-owner">ChatGPT Web + GitHub</span></article>
        <article className="flow-card"><span className="flow-number">03</span><h3>测试与验收</h3><p>确定性 CI 与独立 AI 测试形成质量证据。</p><span className="flow-owner">QEP + Claude Runtime</span></article>
        <article className="flow-card"><span className="flow-number">04</span><h3>交付与复盘</h3><p>审查报告、确认质量门禁并记录最终决定。</p><span className="flow-owner">Workspace + 人工审批</span></article>
      </div>
    </section>
    <section className="section-block"><div className="section-title"><div><span className="eyebrow">SYSTEM STATUS</span><h2>工作台模块</h2></div></div>
      <div className="module-grid"><div className="module-card"><span className="module-icon">▦</span><div><b>项目管理</b><p>已注册 {projectCount} 个 GitHub 项目。</p></div><span className="module-state">QEP 持久化项目库</span></div><div className="module-card"><span className="module-icon">◇</span><div><b>测试与质量</b><p>创建精确 Commit 的 Claude 独立测试任务。</p></div><span className="module-state">真实任务接口</span></div><div className="module-card"><span className="module-icon">⌘</span><div><b>研发协作</b><p>跟踪任务、执行状态和跨工具交接。</p></div><span className="module-state">本地 qe-monitor</span></div></div>
    </section>
    {!serviceReady && <div className="connection-banner error-banner">QEP 本地服务暂不可用。项目管理、Commit 读取和 Claude 任务创建需要先启动 QEP 服务。</div>}
  </>;
}

interface ProjectFormState {
  name: string;
  repositoryUrl: string;
  defaultBranch: string;
  primaryLanguage: string;
  description: string;
  branches: string[];
}

const emptyProjectForm: ProjectFormState = {
  name: "", repositoryUrl: "", defaultBranch: "", primaryLanguage: "",
  description: "", branches: [],
};

function Projects({ projects, onSave, onDelete, serviceError }: {
  projects: Project[];
  onSave: (form: ProjectFormState, editingId: string | null) => Promise<Project>;
  onDelete: (id: string) => Promise<void>;
  serviceError: string;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(emptyProjectForm);
  const [lookupState, setLookupState] = useState<"idle" | "loading" | "ready">("idle");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const openCreate = () => {
    setShowForm(true);
    setEditingId(null);
    setForm(emptyProjectForm);
    setLookupState("idle");
    setError("");
    setNotice("");
  };

  const lookupRepository = async (repositoryUrl = form.repositoryUrl, branch?: string) => {
    if (!repositoryUrl.trim() || lookupState === "loading") return;
    setLookupState("loading");
    setError("");
    try {
      const info = await inspectRepository(repositoryUrl.trim(), branch);
      const segments = repositoryUrl.replace(/\.git\/?$/, "").split("/").filter(Boolean);
      const repoName = segments[segments.length - 1] || "";
      setForm((current) => ({
        ...current,
        repositoryUrl: info.repository_url,
        name: current.name.trim() || repoName,
        defaultBranch: info.selected_branch || info.default_branch,
        primaryLanguage: info.language || "未识别",
        branches: info.branches,
      }));
      setLookupState("ready");
    } catch (reason) {
      setLookupState("idle");
      setError(reason instanceof Error ? reason.message : "读取 GitHub 仓库信息失败");
    }
  };

  const openEdit = (project: Project) => {
    setShowForm(true);
    setEditingId(project.id);
    setForm({
      name: project.name,
      repositoryUrl: project.repositoryUrl,
      defaultBranch: project.defaultBranch,
      primaryLanguage: project.primaryLanguage,
      description: project.description,
      branches: [project.defaultBranch],
    });
    setLookupState("idle");
    setError("");
    setNotice("");
    void lookupRepository(project.repositoryUrl, project.defaultBranch);
  };

  const save = async () => {
    if (!form.repositoryUrl.trim()) {
      setError("请填写 GitHub 仓库地址");
      return;
    }
    setSaving(true);
    setError("");
    try {
      let resolved = form;
      if (!resolved.branches.length || !resolved.defaultBranch) {
        const info = await inspectRepository(resolved.repositoryUrl);
        resolved = {
          ...resolved,
          repositoryUrl: info.repository_url,
          defaultBranch: info.selected_branch || info.default_branch,
          primaryLanguage: info.language || "未识别",
          branches: info.branches,
        };
      }
      if (!resolved.name.trim()) {
        setError("请填写项目名称");
        setSaving(false);
        return;
      }
      await onSave(resolved, editingId);
      setShowForm(false);
      setEditingId(null);
      setForm(emptyProjectForm);
      setLookupState("idle");
      setNotice(editingId ? "项目修改已保存到 QEP。" : "测试项目已克隆并保存到 QEP。");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "保存项目失败");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (project: Project) => {
    if (!window.confirm("确定从 QEP 测试项目列表中移除该项目吗？本地 Git 工作副本会保留，不会删除源仓库。")) return;
    setError("");
    try {
      await onDelete(project.id);
      setNotice("QEP 测试项目注册已移除；本地工作副本已保留。");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "移除项目失败");
    }
  };

  return <>
    <PageHeading eyebrow="WORKSPACE / PROJECTS" title="测试项目" description="为 QEP 测试与质量流程注册代码仓库，并维护其测试工作副本。Workspace 软件项目身份由 Workspace Core 独立管理。" />
    {serviceError && <div className="connection-banner error-banner">{serviceError}</div>}
    <section className="section-block project-toolbar"><div><h2>已登记测试项目</h2><p className="muted">QEP 管理测试项目注册与本地 Git 工作副本；这里不替代 Workspace Core 的软件项目主数据。</p></div><button className="primary-button" type="button" onClick={openCreate}>＋ 注册项目</button></section>
    {notice && <div className="connection-banner success-banner">{notice}</div>}
    {projects.length === 0 ? <div className="empty-panel"><span>▦</span><h2>还没有注册项目</h2><p>添加 GitHub 仓库地址，工作台会读取分支并识别主要语言，保存时由 QEP 克隆项目。</p><button className="secondary-button" type="button" onClick={openCreate}>注册第一个项目</button></div> : <div className="project-list">
      {projects.map((project) => <article className="project-card" key={project.id}>
        <div className="project-card-main"><div className="project-avatar">{project.name.slice(0, 1).toUpperCase()}</div><div><h3>{project.name}</h3><a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">{project.repositoryFullName} ↗</a><p>{project.description || "暂无项目描述"}</p></div></div>
        <div className="project-meta"><span><small>测试分支</small><b>{project.defaultBranch}</b></span><span><small>主要语言</small><b>{project.primaryLanguage}</b></span></div>
        <div className="project-actions"><button className="text-button" type="button" onClick={() => openEdit(project)}>编辑</button><button className="text-button danger-text" type="button" onClick={() => void remove(project)}>移除</button></div>
      </article>)}
    </div>}
    {showForm && <section className="form-panel">
      <div className="form-heading"><div><span className="eyebrow">PROJECT REGISTRATION</span><h2>{editingId ? "编辑项目" : "注册 GitHub 项目"}</h2></div><button className="text-button" type="button" onClick={() => { setEditingId(null); setShowForm(false); setForm(emptyProjectForm); setLookupState("idle"); setError(""); }}>关闭</button></div>
      <label className="field"><span>项目名称</span><input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="例如：Quality Engineering Platform" /></label>
      <label className="field"><span>GitHub 仓库地址</span><div className="inline-field"><input value={form.repositoryUrl} onChange={(event) => { setForm({ ...form, repositoryUrl: event.target.value, defaultBranch: "", primaryLanguage: "", branches: [] }); setLookupState("idle"); }} onBlur={() => void lookupRepository()} placeholder="https://github.com/owner/repository" /><button className="secondary-button" type="button" onClick={() => void lookupRepository()} disabled={lookupState === "loading"}>{lookupState === "loading" ? "识别中…" : "识别仓库"}</button></div></label>
      <div className="form-grid"><label className="field"><span>测试分支（自动识别，可调整）</span><select value={form.defaultBranch} onChange={(event) => setForm({ ...form, defaultBranch: event.target.value })} disabled={!form.branches.length}><option value="">先识别仓库分支</option>{form.branches.map((branch) => <option key={branch} value={branch}>{branch}{branch === form.defaultBranch ? "（默认）" : ""}</option>)}</select></label><label className="field"><span>主要语言（自动识别）</span><input value={form.primaryLanguage} readOnly placeholder="识别仓库后自动填入" /></label></div>
      <label className="field"><span>项目备注（可选）</span><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={2} placeholder="项目用途或补充说明" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button className="secondary-button" type="button" onClick={() => { setEditingId(null); setShowForm(false); setForm(emptyProjectForm); setLookupState("idle"); setError(""); }}>取消</button><button className="primary-button" type="button" onClick={() => void save()} disabled={saving || lookupState === "loading" || !form.repositoryUrl.trim()}>{saving ? "保存中…" : editingId ? "保存修改" : "克隆并注册项目"}</button></div>
      <p className="form-hint">私有仓库使用运行 QEP 服务的操作系统用户所配置的 Git Credential Manager / SSH 凭据；不要把 PAT 或密码写入仓库 URL。首次注册会克隆一份 QEP 管理的本地工作副本。</p>
    </section>}
  </>;
}

function statusLabel(status: string) {
  const labels: Record<string, string> = {
    queued: "排队中", claimed: "已领取", prepared: "已准备", running: "执行中",
    completed: "执行完成", failed: "执行失败", blocked: "已阻塞", cancelled: "已取消",
  };
  return labels[status] || status || "未知";
}

function Quality({ projects }: { projects: Project[] }) {
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const selectedProject = useMemo(() => projects.find((project) => project.id === projectId), [projects, projectId]);
  const [commits, setCommits] = useState<Array<{ sha: string; message: string; date: string; author: string }>>([]);
  const [selectedSha, setSelectedSha] = useState("");
  const [commitState, setCommitState] = useState<"idle" | "loading" | "ready">("idle");
  const [commitError, setCommitError] = useState("");
  const [acceptancePrompt, setAcceptancePrompt] = useState("");
  const [creating, setCreating] = useState(false);
  const [taskError, setTaskError] = useState("");
  const [activeTaskId, setActiveTaskId] = useState("");
  const [taskStatus, setTaskStatus] = useState<ClaudeTestTaskStatus | null>(null);
  const [history, setHistory] = useState<IndependentVerification[]>([]);
  const [historyError, setHistoryError] = useState("");

  useEffect(() => {
    if (!projects.length) {
      setProjectId("");
      return;
    }
    if (!projects.some((project) => project.id === projectId)) setProjectId(projects[0].id);
  }, [projects, projectId]);

  useEffect(() => {
    if (!selectedProject) {
      setCommits([]);
      setSelectedSha("");
      setCommitState("idle");
      setHistory([]);
      return;
    }
    let cancelled = false;
    setCommitState("loading");
    setCommitError("");
    setHistoryError("");
    setCommits([]);
    setSelectedSha("");
    fetchProjectCommits(selectedProject.id).then((items) => {
      if (cancelled) return;
      setCommits(items);
      setSelectedSha(items[0]?.sha ?? "");
      setCommitState("ready");
    }).catch((reason: unknown) => {
      if (cancelled) return;
      setCommitState("idle");
      setCommitError(reason instanceof Error ? reason.message : "读取 Commit 列表失败");
    });
    fetchIndependentVerifications(selectedProject.id).then((result) => {
      if (!cancelled) setHistory(result.verifications);
    }).catch((reason: unknown) => {
      if (!cancelled) setHistoryError(reason instanceof Error ? reason.message : "读取独立测试历史失败");
    });
    return () => { cancelled = true; };
  }, [selectedProject]);

  useEffect(() => {
    if (!activeTaskId) return;
    let cancelled = false;
    let timer: number | undefined;
    const poll = async () => {
      try {
        const current = await fetchClaudeTestTask(activeTaskId);
        if (cancelled) return;
        setTaskStatus(current);
        if (!["completed", "failed", "blocked", "cancelled"].includes(current.status)) {
          timer = window.setTimeout(() => void poll(), 3000);
        } else if (selectedProject) {
          fetchIndependentVerifications(selectedProject.id).then((result) => {
            if (!cancelled) setHistory(result.verifications);
          }).catch(() => undefined);
        }
      } catch (reason) {
        if (!cancelled) {
          setTaskError(reason instanceof Error ? reason.message : "读取任务状态失败");
          timer = window.setTimeout(() => void poll(), 5000);
        }
      }
    };
    void poll();
    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [activeTaskId, selectedProject]);

  const selectedCommit = commits.find((commit) => commit.sha === selectedSha);

  const submitTask = async () => {
    if (!selectedProject || !selectedSha || !acceptancePrompt.trim()) return;
    setCreating(true);
    setTaskError("");
    setTaskStatus(null);
    try {
      const task = await createClaudeTestTask({
        repository_url: selectedProject.repositoryUrl,
        branch: selectedProject.defaultBranch,
        target_commit_sha: selectedSha,
        acceptance_prompt: acceptancePrompt.trim(),
      });
      setActiveTaskId(task.task_id);
      setTaskStatus({
        task_id: task.task_id,
        status: task.status,
        latest_event: null,
        report: null,
        task: {
          repository_url: task.repository_url,
          branch: task.branch,
          target_commit_sha: task.target_commit_sha,
          prompt_sha256: task.prompt_sha256,
          created_at: task.created_at,
        },
        verification_id: null,
        project_id: selectedProject.id,
      });
    } catch (reason) {
      setTaskError(reason instanceof Error ? reason.message : "创建 Claude 独立测试任务失败");
    } finally {
      setCreating(false);
    }
  };

  const verdict = taskStatus?.report?.test_verdict || taskStatus?.report?.verdict;

  return <>
    <PageHeading eyebrow="WORKSPACE / QUALITY" title="测试与质量" description="从 QEP 已注册项目发起 Claude 独立测试。任务由 QEP 写入共享 inbox，qe-monitor 在本地按精确 SHA 检出并执行。" />
    {projects.length === 0 ? <div className="empty-panel"><span>◇</span><h2>请先注册被测项目</h2><p>项目注册后，这里会从 QEP 本地 Git 工作副本加载 Commit 列表。</p><NavLink className="secondary-button" to="/projects">前往项目管理</NavLink></div> : <section className="form-panel test-form">
      <div className="form-heading"><div><span className="eyebrow">CLAUDE INDEPENDENT TEST</span><h2>创建独立测试任务</h2></div><span className="status-chip">手动触发</span></div>
      <label className="field"><span>被测项目</span><select value={projectId} onChange={(event) => setProjectId(event.target.value)}>{projects.map((project) => <option key={project.id} value={project.id}>{project.name} · {project.repositoryFullName}</option>)}</select></label>
      {selectedProject && <>
        <div className="form-grid"><label className="field"><span>仓库地址（来自项目，不可编辑）</span><input value={selectedProject.repositoryUrl} readOnly /></label><label className="field"><span>测试分支（来自项目，不可编辑）</span><input value={selectedProject.defaultBranch} readOnly /></label></div>
        <div className="form-grid"><label className="field"><span>主要语言</span><input value={selectedProject.primaryLanguage} readOnly /></label><label className="field"><span>目标 Commit（按提交时间倒序）</span><select value={selectedSha} onChange={(event) => setSelectedSha(event.target.value)} disabled={commitState !== "ready" || commits.length === 0}><option value="">{commitState === "loading" ? "正在从 QEP 同步 Commit…" : "请选择 Commit"}</option>{commits.map((commit) => <option key={commit.sha} value={commit.sha}>{commit.message}</option>)}</select></label></div>
        {commitError && <p className="form-error" role="alert">{commitError}</p>}
        {selectedCommit && <div className="selected-commit"><span>已选 Commit SHA</span><code>{selectedCommit.sha}</code><small>{new Date(selectedCommit.date).toLocaleString()} · {selectedCommit.author} · {commits.length} 条提交记录</small></div>}
        {!commitError && commitState === "ready" && commits.length === 0 && <p className="form-hint">该分支暂无可用 Commit。</p>}
      </>}
      <label className="field"><span>测试要求 / 验收提示词</span><textarea value={acceptancePrompt} onChange={(event) => setAcceptancePrompt(event.target.value)} rows={6} placeholder="描述需要 Claude 独立验证的功能、范围、约束和验收标准。" /></label>
      {taskError && <p className="form-error" role="alert">{taskError}</p>}
      <div className="form-actions"><button className="primary-button" type="button" onClick={() => void submitTask()} disabled={!selectedProject || !selectedSha || !acceptancePrompt.trim() || commitState !== "ready" || creating}>{creating ? "正在创建…" : "创建并派发 Claude 测试"}</button><a className="secondary-button" href={QEP_URL} target="_blank" rel="noopener noreferrer">打开 QEP ↗</a></div>
      {taskStatus && <div className="task-result"><div className="task-result-heading"><b>任务已登记 · {statusLabel(taskStatus.status)}</b><span>{verdict || ""}</span></div><small>Task ID</small><code>{taskStatus.task_id}</code>{taskStatus.task && <><small>目标 Commit</small><code>{taskStatus.task.target_commit_sha}</code></>}{taskStatus.report?.summary && <p>{taskStatus.report.summary}</p>}{taskStatus.report?.findings?.length ? <p>发现 {taskStatus.report.findings.length} 项问题，请在 QEP 查看完整报告和证据。</p> : null}</div>}
      <p className="form-hint">提交后 QEP 会生成不可变任务快照并写入 QE_COLLABORATION_TASK_INBOX；qe-monitor 负责领取、精确 SHA 检出、Claude Agent SDK 执行和报告发布。执行状态与测试结论分开记录。</p>
    </section>}
    {selectedProject && <section className="section-block"><div className="section-title"><div><span className="eyebrow">INDEPENDENT VERIFICATION</span><h2>独立测试历史</h2></div></div>
      {historyError && <p className="form-error" role="alert">{historyError}</p>}
      {history.length === 0 ? <p className="muted">该项目暂无独立测试记录。</p> : <div className="history-list">{history.slice(0, 8).map((item) => <article className="history-item" key={item.verification_id}><div><b>{statusLabel(item.task_status)}</b><small>{item.target_commit_sha}</small></div><div><span>{item.verdict || "尚无测试结论"}</span><small>{item.created_at ? new Date(item.created_at).toLocaleString() : item.task_id}</small></div></article>)}</div>}
    </section>}
  </>;
}

function Collaboration() {
  return <><PageHeading eyebrow="WORKSPACE / COLLABORATION" title="研发协作" description="统一查看 QEP 任务登记、qe-monitor 本地执行和独立验收记录。" />
    <div className="external-card"><div><span className="eyebrow">QE COLLABORATION</span><h2>跨工具协作服务</h2><p>QE Collaboration 提供共享任务协议和 qe-monitor 本地执行组件；QEP 负责生成任务快照、记录状态和展示报告。</p></div><a className="secondary-button" href="https://github.com/yanglangjun/-qe-collaboration" target="_blank" rel="noopener noreferrer">查看协作仓库 ↗</a></div>
  </>;
}

function NotFound() {
  return <div className="empty-panel"><h2>页面不存在</h2><p>请从左侧导航选择工作区模块。</p></div>;
}

export default function App() {
  const location = useLocation();
  const current = navigation.find((item) => item.to === location.pathname);
  const [projects, setProjects] = useState<Project[]>([]);
  const [serviceReady, setServiceReady] = useState(false);
  const [serviceError, setServiceError] = useState("正在连接 QEP 本地服务…");

  const refreshProjects = async () => {
    const items = await fetchProjects();
    setProjects(items);
    setServiceReady(true);
    setServiceError("");
  };

  useEffect(() => {
    let active = true;
    fetchProjects().then((items) => {
      if (!active) return;
      setProjects(items);
      setServiceReady(true);
      setServiceError("");
    }).catch((reason: unknown) => {
      if (!active) return;
      setServiceReady(false);
      setServiceError(reason instanceof Error ? reason.message : "无法连接 QEP 本地服务");
    });
    return () => { active = false; };
  }, []);

  const saveProject = async (form: ProjectFormState, editingId: string | null) => {
    const saved = editingId
      ? await updateProject({
          id: editingId,
          name: form.name.trim(),
          language: form.primaryLanguage,
          notes: form.description.trim(),
          branch: form.defaultBranch,
        })
      : await createProject({
          name: form.name.trim(),
          repositoryUrl: form.repositoryUrl.trim(),
          branch: form.defaultBranch,
          notes: form.description.trim(),
        });
    await refreshProjects();
    return saved;
  };

  const removeProject = async (id: string) => {
    await deleteQepProject(id);
    await refreshProjects();
  };

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">✳</div><div><b>AI Engineering</b><span>WORKSPACE</span></div></div>
      <div className="sidebar-caption">WORKSPACE</div>
      <nav aria-label="主导航">{navigation.map((item) => <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}><span className="nav-icon">{item.icon}</span>{item.label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="human-badge">人</div><div><b>研发负责人</b><span>最终决策者</span></div></div>
    </aside>
    <main className="main-area">
      <div className="topbar"><div className="breadcrumb">工作台 <span>/</span> {current?.label ?? "页面"}</div><div className="topbar-actions"><span className="local-indicator"><i /> {serviceReady ? "QEP 已连接" : "QEP 未连接"}</span><a className="chat-link" href={CHATGPT_URL} target="_blank" rel="noopener noreferrer">ChatGPT <span aria-hidden="true">↗</span></a></div></div>
      <div className="content"><Routes><Route path="/" element={<Overview projectCount={projects.length} serviceReady={serviceReady} />} /> <Route path="/workspace-projects" element={<WorkspaceProjects />} /><Route path="/projects" element={<Projects projects={projects} onSave={saveProject} onDelete={removeProject} serviceError={serviceReady ? "" : serviceError} />} /><Route path="/quality" element={<Quality projects={projects} />} /><Route path="/collaboration" element={<Collaboration />} /><Route path="*" element={<NotFound />} /></Routes>
        <footer>AI ENGINEERING WORKSPACE <span>PERSONAL TEAM · HUMAN IN CONTROL</span></footer>
      </div>
    </main>
  </div>;
}
