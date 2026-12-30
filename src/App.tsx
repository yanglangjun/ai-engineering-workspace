import { NavLink, Route, Routes, useLocation } from "react-router-dom";

const CHATGPT_URL = "https://chatgpt.com/";

const navigation = [
  { to: "/", label: "研发概览", icon: "◫", end: true },
  { to: "/projects", label: "项目管理", icon: "▦" },
  { to: "/quality", label: "测试与质量", icon: "◇" },
  { to: "/collaboration", label: "研发协作", icon: "⌘" },
];

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <header className="page-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></header>;
}

function Overview() {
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
      <div className="module-grid"><div className="module-card"><span className="module-icon">▦</span><div><b>项目管理</b><p>注册 GitHub 项目并维护项目上下文。</p></div><span className="module-state">基础入口</span></div><div className="module-card"><span className="module-icon">◇</span><div><b>测试与质量</b><p>管理测试资产、测试任务和质量证据。</p></div><span className="module-state">连接 QEP</span></div><div className="module-card"><span className="module-icon">⌘</span><div><b>研发协作</b><p>跟踪任务、执行状态和跨工具交接。</p></div><span className="module-state">连接 QE Collaboration</span></div></div>
    </section>
  </>;
}

function Projects() {
  return <><PageHeading eyebrow="WORKSPACE / PROJECTS" title="项目管理" description="项目注册与 GitHub 仓库关联是研发上下文的起点。" />
    <div className="notice"><b>项目注册能力正在接入</b><p>后续在此管理项目、GitHub 仓库、默认分支、上下文基线和研发周期。项目注册必须关联 GitHub 仓库，避免工作台猜测当前项目。</p></div>
    <div className="empty-panel"><span>▦</span><h2>尚未连接项目服务</h2><p>当前前端基础已就绪，项目 CRUD 与启动包生成将在后续阶段接入对应后端契约。</p></div>
  </>;
}

function Quality() {
  return <><PageHeading eyebrow="WORKSPACE / QUALITY" title="测试与质量" description="在质量工程平台发起测试，追踪执行状态、测试结论与证据。" />
    <div className="external-card"><div><span className="eyebrow">QUALITY ENGINEERING PLATFORM</span><h2>质量工程平台</h2><p>测试资产、回归计划、测试任务和质量报告由 QEP 专业模块负责。</p></div><a className="secondary-button" href="https://github.com/yanglangjun/quality-engineering-platform" target="_blank" rel="noopener noreferrer">查看 QEP 仓库 ↗</a></div>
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

export default function App() {
  const location = useLocation();
  const current = navigation.find((item) => item.to === location.pathname);
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">✳</div><div><b>AI Engineering</b><span>WORKSPACE</span></div></div>
      <div className="sidebar-caption">WORKSPACE</div>
      <nav aria-label="主导航">{navigation.map((item) => <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}><span className="nav-icon">{item.icon}</span>{item.label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="human-badge">人</div><div><b>研发负责人</b><span>最终决策者</span></div></div>
    </aside>
    <main className="main-area">
      <div className="topbar"><div className="breadcrumb">工作台 <span>/</span> {current?.label ?? "页面"}</div><div className="topbar-actions"><span className="local-indicator"><i /> 本地优先</span><a className="chat-link" href={CHATGPT_URL} target="_blank" rel="noopener noreferrer">ChatGPT <span aria-hidden="true">↗</span></a></div></div>
      <div className="content"><Routes><Route path="/" element={<Overview />} /><Route path="/projects" element={<Projects />} /><Route path="/quality" element={<Quality />} /><Route path="/collaboration" element={<Collaboration />} /><Route path="*" element={<NotFound />} /></Routes>
        <footer>AI ENGINEERING WORKSPACE <span>PERSONAL TEAM · HUMAN IN CONTROL</span></footer>
      </div>
    </main>
  </div>;
}
