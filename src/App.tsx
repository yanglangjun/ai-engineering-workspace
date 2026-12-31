import { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { fetchGitHubCommits, fetchGitHubRepository, type GitHubCommit } from "./services/github";
import { PROJECT_STORAGE_KEY, type Project } from "./types/project";

const CHATGPT_URL = "https://chatgpt.com/";
const QEP_URL = "https://github.com/yanglangjun/quality-engineering-platform";

const navigation = [
  { to: "/", label: "研发概览", icon: "◫", end: true },
  { to: "/projects", label: "项目管理", icon: "▦" },
  { to: "/quality", label: "测试与质量", icon: "◇" },
  { to: "/collaboration", label: "研发协作", icon: "⌘" },
];

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <header className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></header>;
}

function Overview({ projectCount }: { projectCount: number }) {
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
      <div className="module-grid"><div className="module-card"><span className="module-icon">▦</span><div><b>项目管理</b><p>已注册 {projectCount} 个 GitHub 项目。</p></div><span className="module-state">本地项目库</span></div><div className="module-card"><span className="module-icon">◇</span><div><b>测试与质量</b><p>从项目仓库和分支选择精确 Commit。</p></div><span className="module-state">Commit 选择已接入</span></div><div className="module-card"><span className="module-icon">⌘</span><div><b>研发协作</b><p>跟踪任务、执行状态和跨工具交接。</p></div><span className="module-state">服务待接入</span></div></div>
    </section>
  </>;
}

interface ProjectFormState {
  name: string;
  repositoryUrl: string;
  defaultBranch: string;
  primaryLanguage: string;
  description: string;
  owner: string;
  repositoryName: string;
  repositoryFullName: string;
}

const emptyProjectForm: ProjectFormState = {
  name: "", repositoryUrl: "", defaultBranch: "", primaryLanguage: "",
  description: "", owner: "", repositoryName: "", repositoryFullName: "",
};

function Projects({ projects, onSave, onDelete }: {
  projects: Project[];
  onSave: (project: Project) => void;
  onDelete: (id: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(emptyProjectForm);
  const [lookupState, setLookupState] = useState<"idle" | "loading" | "ready">("idle");
  const [error, setError] = useState("");

  const openCreate = () => {
    setShowForm(true);
    setEditingId(null);
    setForm(emptyProjectForm);
    setLookupState("idle");
    setError("");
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
      owner: project.owner,
      repositoryName: project.repositoryName,
      repositoryFullName: project.repositoryFullName,
    });
    setLookupState("ready");
    setError("");
  };

  const lookupRepository = async () => {
    if (!form.repositoryUrl.trim() || lookupState === "loading") return;
    setLookupState("loading");
    setError("");
    try {
      const info = await fetchGitHubRepository(form.repositoryUrl);
      setForm((current) => ({
        ...current,
        name: current.name.trim() || info.name,
        repositoryUrl: info.htmlUrl,
        defaultBranch: info.defaultBranch,
        primaryLanguage: info.primaryLanguage || "未识别",
        description: current.description.trim() || info.description || "",
        owner: info.owner,
        repositoryName: info.name,
        repositoryFullName: info.fullName,
      }));
      setLookupState("ready");
    } catch (reason) {
      setLookupState("idle");
      setError(reason instanceof Error ? reason.message : "读取 GitHub 仓库信息失败");
    }
  };

  const saveProject = async () => {
    let resolved = form;
    if (!form.owner || !form.repositoryName || !form.defaultBranch) {
      setError("");
      setLookupState("loading");
      try {
        const info = await fetchGitHubRepository(form.repositoryUrl);
        resolved = {
          ...form,
          name: form.name.trim() || info.name,
          repositoryUrl: info.htmlUrl,
          defaultBranch: info.defaultBranch,
          primaryLanguage: info.primaryLanguage || "未识别",
          description: form.description.trim() || info.description || "",
          owner: info.owner,
          repositoryName: info.name,
          repositoryFullName: info.fullName,
        };
      } catch (reason) {
        setLookupState("idle");
        setError(reason instanceof Error ? reason.message : "无法读取仓库信息");
        return;
      }
    }

    if (!resolved.name.trim()) {
      setError("请填写项目名称");
      return;
    }

    const now = new Date().toISOString();
    const existing = projects.find((project) => project.id === editingId);
    onSave({
      id: editingId ?? crypto.randomUUID(),
      name: resolved.name.trim(),
      repositoryUrl: resolved.repositoryUrl,
      repositoryFullName: resolved.repositoryFullName,
      owner: resolved.owner,
      repositoryName: resolved.repositoryName,
      defaultBranch: resolved.defaultBranch,
      primaryLanguage: resolved.primaryLanguage || "未识别",
      description: resolved.description.trim(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });
    setEditingId(null);
    setShowForm(false);
    setForm(emptyProjectForm);
    setLookupState("idle");
    setError("");
  };

  return <>
    <PageHeading eyebrow="WORKSPACE / PROJECTS" title="项目管理" description="注册 GitHub 项目后，工作台会自动读取默认分支和主要语言，并将项目上下文用于独立测试。" />
    <section className="section-block project-toolbar"><div><h2>已注册项目</h2><p className="muted">项目数据保存在当前浏览器；仓库元数据来自 GitHub。</p></div><button className="primary-button" type="button" onClick={openCreate}>＋ 注册项目</button></section>
    {projects.length === 0 ? <div className="empty-panel"><span>▦</span><h2>还没有注册项目</h2><p>添加 GitHub 仓库地址，工作台将自动识别默认分支和主要编程语言。</p><button className="secondary-button" type="button" onClick={openCreate}>注册第一个项目</button></div> : <div className="project-list">
      {projects.map((project) => <article className="project-card" key={project.id}>
        <div className="project-card-main"><div className="project-avatar">{project.name.slice(0, 1).toUpperCase()}</div><div><h3>{project.name}</h3><a href={project.repositoryUrl} target="_blank" rel="noopener noreferrer">{project.repositoryFullName} ↗</a><p>{project.description || "暂无项目描述"}</p></div></div>
        <div className="project-meta"><span><small>默认分支</small><b>{project.defaultBranch}</b></span><span><small>主要语言</small><b>{project.primaryLanguage}</b></span></div>
        <div className="project-actions"><button className="text-button" type="button" onClick={() => openEdit(project)}>编辑</button><button className="text-button danger-text" type="button" onClick={() => onDelete(project.id)}>删除</button></div>
      </article>)}
    </div>}
    {showForm && <section className="form-panel">
      <div className="form-heading"><div><span className="eyebrow">PROJECT REGISTRATION</span><h2>{editingId ? "编辑项目" : "注册 GitHub 项目"}</h2></div><button className="text-button" type="button" onClick={() => { setEditingId(null); setShowForm(false); setForm(emptyProjectForm); setLookupState("idle"); setError(""); }}>关闭</button></div>
      <label className="field"><span>项目名称</span><input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="例如：Quality Engineering Platform" /></label>
      <label className="field"><span>GitHub 仓库地址</span><div className="inline-field"><input value={form.repositoryUrl} onChange={(event) => { setForm({ ...form, repositoryUrl: event.target.value, owner: "", repositoryName: "", repositoryFullName: "", defaultBranch: "", primaryLanguage: "" }); setLookupState("idle"); }} onBlur={lookupRepository} placeholder="https://github.com/owner/repository" /><button className="secondary-button" type="button" onClick={lookupRepository} disabled={lookupState === "loading"}>{lookupState === "loading" ? "读取中…" : "识别仓库"}</button></div></label>
      <div className="form-grid"><label className="field"><span>测试 / 默认分支（自动识别）</span><input value={form.defaultBranch} readOnly placeholder="根据仓库地址自动填入" /></label><label className="field"><span>主要语言（自动识别）</span><input value={form.primaryLanguage} readOnly placeholder="根据仓库地址自动填入" /></label></div>
      <label className="field"><span>项目描述（可选）</span><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} rows={2} placeholder="项目用途或补充说明" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions"><button className="secondary-button" type="button" onClick={() => { setEditingId(null); setShowForm(false); setForm(emptyProjectForm); setLookupState("idle"); setError(""); }}>取消</button><button className="primary-button" type="button" onClick={saveProject} disabled={lookupState === "loading" || !form.repositoryUrl.trim()}>{editingId ? "保存修改" : "保存项目"}</button></div>
      <p className="form-hint">说明：当前版本通过 GitHub 公共 REST API 读取仓库信息，私有仓库需待 GitHub 授权服务接入后支持。</p>
    </section>}
  </>;
}

function Quality({ projects }: { projects: Project[] }) {
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "");
  const selectedProject = useMemo(() => projects.find((project) => project.id === projectId), [projects, projectId]);
  const [commits, setCommits] = useState<GitHubCommit[]>([]);
  const [selectedSha, setSelectedSha] = useState("");
  const [commitState, setCommitState] = useState<"idle" | "loading" | "ready">("idle");
  const [commitError, setCommitError] = useState("");
  const [acceptancePrompt, setAcceptancePrompt] = useState("");
  const [copied, setCopied] = useState(false);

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
      return;
    }

    const controller = new AbortController();
    setCommitState("loading");
    setCommitError("");
    setCommits([]);
    setSelectedSha("");

    fetchGitHubCommits(
      { owner: selectedProject.owner, name: selectedProject.repositoryName },
      selectedProject.defaultBranch,
      controller.signal,
    ).then((items) => {
      setCommits(items);
      setSelectedSha(items[0]?.sha ?? "");
      setCommitState("ready");
    }).catch((reason: unknown) => {
      if (controller.signal.aborted) return;
      setCommitState("idle");
      setCommitError(reason instanceof Error ? reason.message : "读取 Commit 列表失败");
    });

    return () => controller.abort();
  }, [selectedProject]);

  const selectedCommit = commits.find((commit) => commit.sha === selectedSha);

  const copyTaskPayload = async () => {
    if (!selectedProject || !selectedSha || !acceptancePrompt.trim()) return;
    const payload = {
      repository_url: selectedProject.repositoryUrl,
      branch: selectedProject.defaultBranch,
      target_commit_sha: selectedSha,
      acceptance_prompt: acceptancePrompt.trim(),
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCommitError("复制失败，请检查浏览器剪贴板权限");
    }
  };

  return <>
    <PageHeading eyebrow="WORKSPACE / QUALITY" title="测试与质量" description="从已注册项目发起 Claude 独立测试。仓库地址和分支自动继承项目配置，Commit 通过提交说明选择，实际提交 SHA 单独传递。" />
    {projects.length === 0 ? <div className="empty-panel"><span>◇</span><h2>请先注册被测项目</h2><p>项目注册后，这里会自动带入仓库地址、默认分支，并加载该分支的 Commit 列表。</p><NavLink className="secondary-button" to="/projects">前往项目管理</NavLink></div> : <section className="form-panel test-form">
      <div className="form-heading"><div><span className="eyebrow">CLAUDE INDEPENDENT TEST</span><h2>创建独立测试任务</h2></div><span className="status-chip">手动触发</span></div>
      <label className="field"><span>被测项目</span><select value={projectId} onChange={(event) => setProjectId(event.target.value)}>{projects.map((project) => <option key={project.id} value={project.id}>{project.name} · {project.repositoryFullName}</option>)}</select></label>
      {selectedProject && <>
        <div className="form-grid"><label className="field"><span>仓库地址（来自项目，不可编辑）</span><input value={selectedProject.repositoryUrl} readOnly /></label><label className="field"><span>测试分支（来自项目，不可编辑）</span><input value={selectedProject.defaultBranch} readOnly /></label></div>
        <div className="form-grid"><label className="field"><span>主要语言</span><input value={selectedProject.primaryLanguage} readOnly /></label><label className="field"><span>目标 Commit（按时间倒序）</span><select value={selectedSha} onChange={(event) => setSelectedSha(event.target.value)} disabled={commitState !== "ready" || commits.length === 0}><option value="">{commitState === "loading" ? "正在加载 Commit…" : "请选择 Commit"}</option>{commits.map((commit) => <option key={commit.sha} value={commit.sha}>{commit.message}</option>)}</select></label></div>
        {commitError && <p className="form-error" role="alert">{commitError}</p>}
        {selectedCommit && <div className="selected-commit"><span>已选 Commit SHA</span><code>{selectedCommit.sha}</code><small>{new Date(selectedCommit.date).toLocaleString()} · {commits.length} 条提交记录</small></div>}
        {!commitError && commitState === "ready" && commits.length === 0 && <p className="form-hint">该分支暂无可用 Commit。</p>}
      </>}
      <label className="field"><span>测试要求 / 验收提示词</span><textarea value={acceptancePrompt} onChange={(event) => setAcceptancePrompt(event.target.value)} rows={6} placeholder="描述需要 Claude 独立验证的功能、范围、约束和验收标准。" /></label>
      <div className="form-actions"><button className="primary-button" type="button" onClick={copyTaskPayload} disabled={!selectedProject || !selectedSha || !acceptancePrompt.trim() || commitState !== "ready"}>{copied ? "已复制任务参数" : "复制测试任务参数"}</button><a className="secondary-button" href={QEP_URL} target="_blank" rel="noopener noreferrer">打开 QEP ↗</a></div>
      <p className="form-hint">当前工作台尚未接入 QEP 的任务创建接口。此处已完成项目上下文继承和 Commit SHA 选择；复制的参数可用于后续任务接口联调。不会在此处伪装成已创建 Claude 任务。</p>
    </section>}
  </>;
}

function Collaboration() {
  return <><PageHeading eyebrow="WORKSPACE / COLLABORATION" title="研发协作" description="统一查看任务协调、qe-monitor 本地执行和独立验收记录。" />
    <div className="external-card"><div><span className="eyebrow">QE COLLABORATION</span><h2>跨工具协作服务</h2><p>负责任务登记、执行协调、状态事件和证据追溯；本地 qe-monitor 负责 Agent Runtime 生命周期。</p></div><a className="secondary-button" href="https://github.com/yanglangjun/-qe-collaboration" target="_blank" rel="noopener noreferrer">查看协作仓库 ↗</a></div>
  </>;
}

function NotFound() {
  return <div className="empty-panel"><h2>页面不存在</h2><p>请从左侧导航选择工作区模块。</p></div>;
}

function readStoredProjects(): Project[] {
  try {
    const raw = localStorage.getItem(PROJECT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed as Project[] : [];
  } catch {
    return [];
  }
}

export default function App() {
  const location = useLocation();
  const current = navigation.find((item) => item.to === location.pathname);
  const [projects, setProjects] = useState<Project[]>(readStoredProjects);

  useEffect(() => {
    localStorage.setItem(PROJECT_STORAGE_KEY, JSON.stringify(projects));
  }, [projects]);

  const saveProject = (project: Project) => {
    setProjects((currentProjects) => {
      const exists = currentProjects.some((item) => item.id === project.id);
      return exists
        ? currentProjects.map((item) => item.id === project.id ? project : item)
        : [...currentProjects, project];
    });
  };

  const deleteProject = (id: string) => {
    if (!window.confirm("确定删除这个项目吗？删除后不会影响 GitHub 仓库。")) return;
    setProjects((currentProjects) => currentProjects.filter((project) => project.id !== id));
  };

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">✳</div><div><b>AI Engineering</b><span>WORKSPACE</span></div></div>
      <div className="sidebar-caption">WORKSPACE</div>
      <nav aria-label="主导航">{navigation.map((item) => <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}><span className="nav-icon">{item.icon}</span>{item.label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="human-badge">人</div><div><b>研发负责人</b><span>最终决策者</span></div></div>
    </aside>
    <main className="main-area">
      <div className="topbar"><div className="breadcrumb">工作台 <span>/</span> {current?.label ?? "页面"}</div><div className="topbar-actions"><span className="local-indicator"><i /> 本地优先</span><a className="chat-link" href={CHATGPT_URL} target="_blank" rel="noopener noreferrer">ChatGPT <span aria-hidden="true">↗</span></a></div></div>
      <div className="content"><Routes><Route path="/" element={<Overview projectCount={projects.length} />} /><Route path="/projects" element={<Projects projects={projects} onSave={saveProject} onDelete={deleteProject} />} /><Route path="/quality" element={<Quality projects={projects} />} /><Route path="/collaboration" element={<Collaboration />} /><Route path="*" element={<NotFound />} /></Routes>
        <footer>AI ENGINEERING WORKSPACE <span>PERSONAL TEAM · HUMAN IN CONTROL</span></footer>
      </div>
    </main>
  </div>;
}
