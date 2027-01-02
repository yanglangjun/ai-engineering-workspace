import { useEffect, useState } from "react";
import {
  createWorkspaceProject, fetchWorkspaceProjects, inspectWorkspaceRepository,
  type WorkspaceProject, type WorkspaceRepositoryInspection,
} from "../../services/workspace";

export default function WorkspaceProjects() {
  const [projects, setProjects] = useState<WorkspaceProject[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [repositoryUrl, setRepositoryUrl] = useState("");
  const [inspection, setInspection] = useState<WorkspaceRepositoryInspection | null>(null);
  const [branch, setBranch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = async () => setProjects(await fetchWorkspaceProjects());

  useEffect(() => {
    let active = true;
    fetchWorkspaceProjects().then((items) => { if (active) setProjects(items); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "加载项目失败"); });
    return () => { active = false; };
  }, []);

  const inspect = async () => {
    if (!repositoryUrl.trim() || loading) return;
    setLoading(true); setError(""); setNotice(""); setInspection(null);
    try {
      const result = await inspectWorkspaceRepository(repositoryUrl);
      setInspection(result); setBranch(result.selected_branch);
      if (!name.trim()) setName(result.repository_full_name.split("/").pop() || "");
      if (!description.trim()) setDescription(result.description);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "仓库识别失败");
    } finally { setLoading(false); }
  };

  const changeBranch = async (nextBranch: string) => {
    setBranch(nextBranch); setLoading(true); setError("");
    try { setInspection(await inspectWorkspaceRepository(repositoryUrl, nextBranch)); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "读取分支失败"); }
    finally { setLoading(false); }
  };

  const save = async () => {
    if (!inspection || !name.trim() || !branch) return;
    setSaving(true); setError(""); setNotice("");
    try {
      await createWorkspaceProject({ name: name.trim(), description: description.trim(), repository_url: inspection.repository_url, branch, expected_head_sha: inspection.head_sha });
      await refresh();
      setName(""); setDescription(""); setRepositoryUrl(""); setInspection(null); setBranch("");
      setNotice("项目已登记，初始 Commit SHA 已作为不可变基线保存。");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "项目登记失败");
    } finally { setSaving(false); }
  };

  return <>
    <header className="page-heading">
      <div className="eyebrow">WORKSPACE / SOFTWARE PROJECTS</div>
      <h1>软件项目</h1>
      <p>导入已有 GitHub 项目，读取仓库信息，并将所选分支当前指向的完整 Commit SHA 固定为项目初始基线。</p>
    </header>
    <section className="section-block project-toolbar">
      <div><h2>已登记项目</h2><p className="muted">项目、仓库关联和基线由 Workspace Core 独立管理。</p></div>
    </section>
    {error && <div className="connection-banner error-banner" role="alert">{error}</div>}
    {notice && <div className="connection-banner success-banner" role="status">{notice}</div>}
    <section className="form-panel">
      <div className="form-heading"><div><span className="eyebrow">IMPORT EXISTING REPOSITORY</span><h2>导入 GitHub 仓库</h2></div></div>
      <label className="field"><span>GitHub 仓库地址</span><div className="inline-field">
        <input value={repositoryUrl} onChange={(event) => { setRepositoryUrl(event.target.value); setInspection(null); }} placeholder="https://github.com/owner/repository" />
        <button className="secondary-button" type="button" disabled={loading || !repositoryUrl.trim()} onClick={() => void inspect()}>{loading ? "读取中…" : "识别仓库"}</button>
      </div></label>
      {inspection && <>
        <div className="form-grid">
          <label className="field"><span>项目名称</span><input value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label className="field"><span>基线分支</span><select value={branch} onChange={(event) => void changeBranch(event.target.value)}>{inspection.branches.map((item) => <option key={item} value={item}>{item}{item === inspection.default_branch ? "（默认分支）" : ""}</option>)}</select></label>
        </div>
        <label className="field"><span>项目描述</span><textarea rows={2} value={description} onChange={(event) => setDescription(event.target.value)} /></label>
        <div className="selected-commit">
          <span>将固定为初始基线的 Commit SHA</span><code>{inspection.head_sha}</code>
          <small>{inspection.head_message || "无提交说明"} · {inspection.head_author || "未知作者"} · {inspection.language || "未识别语言"}</small>
        </div>
        <div className="form-actions"><button className="primary-button" type="button" disabled={saving || loading || !name.trim()} onClick={() => void save()}>{saving ? "正在登记…" : "登记项目并固定基线"}</button></div>
      </>}
      <p className="form-hint">私有仓库访问凭据由 Workspace Core 后端环境变量管理；不会发送到浏览器，也不会写入仓库地址。</p>
    </section>
    <section className="section-block">
      {projects.length === 0 ? <div className="empty-panel"><span>▦</span><h2>还没有 Workspace 项目</h2><p>识别一个 GitHub 仓库后即可登记第一个软件项目。</p></div> : <div className="project-list">
        {projects.map((project) => <article className="project-card" key={project.id}>
          <div className="project-card-main"><div className="project-avatar">{project.name.slice(0, 1).toUpperCase()}</div><div>
            <h3>{project.name}</h3><a href={project.repository.url} target="_blank" rel="noopener noreferrer">{project.repository.url.replace("https://github.com/", "")} ↗</a>
            <p>{project.description || "暂无项目描述"}</p>
          </div></div>
          <div className="project-meta"><span><small>基线分支</small><b>{project.baseline?.branch || "—"}</b></span><span><small>语言</small><b>{project.repository.language || "未识别"}</b></span></div>
          <div className="project-actions"><span className="muted">SHA {project.baseline?.commit_sha.slice(0, 8) || "—"}</span></div>
          {project.baseline && <div className="selected-commit"><span>不可变基线 · {project.baseline.branch}</span><code>{project.baseline.commit_sha}</code><small>{project.baseline.message} · {project.baseline.author || "未知作者"}</small></div>}
        </article>)}
      </div>}
    </section>
  </>;
}
