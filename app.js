const state = {
  authenticated: false,
  user: null,
  dashboard: null,
  activeProjectId: null,
  activeView: "overview",
};

const elements = {
  loginView: document.getElementById("loginView"),
  appView: document.getElementById("appView"),
  loginForm: document.getElementById("loginForm"),
  registerForm: document.getElementById("registerForm"),
  loginEmail: document.getElementById("loginEmail"),
  loginPassword: document.getElementById("loginPassword"),
  loginMessage: document.getElementById("loginMessage"),
  registerName: document.getElementById("registerName"),
  registerEmail: document.getElementById("registerEmail"),
  registerPassword: document.getElementById("registerPassword"),
  registerRole: document.getElementById("registerRole"),
  registerTitle: document.getElementById("registerTitle"),
  registerMessage: document.getElementById("registerMessage"),
  showRegisterBtn: document.getElementById("showRegisterBtn"),
  showLoginBtn: document.getElementById("showLoginBtn"),
  demoUsers: document.getElementById("demoUsers"),
  logoutBtn: document.getElementById("logoutBtn"),
  userName: document.getElementById("userName"),
  userRole: document.getElementById("userRole"),
  navButtons: Array.from(document.querySelectorAll(".nav-button")),
  appNotice: document.getElementById("appNotice"),
  pageTitle: document.getElementById("pageTitle"),
  pageSubtitle: document.getElementById("pageSubtitle"),
  sidebarProjectName: document.getElementById("sidebarProjectName"),
  sidebarProjectMeta: document.getElementById("sidebarProjectMeta"),
  activeProjectName: document.getElementById("activeProjectName"),
  activeProjectDescription: document.getElementById("activeProjectDescription"),
  riskIndexValue: document.getElementById("riskIndexValue"),
  trendDirection: document.getElementById("trendDirection"),
  heroStats: document.getElementById("heroStats"),
  schedulerStatus: document.getElementById("schedulerStatus"),
  projectList: document.getElementById("projectList"),
  projectTemplate: document.getElementById("projectCardTemplate"),
  projectForm: document.getElementById("projectForm"),
  projectName: document.getElementById("projectName"),
  projectDescription: document.getElementById("projectDescription"),
  projectKeywords: document.getElementById("projectKeywords"),
  projectSources: document.getElementById("projectSources"),
  projectFrequency: document.getElementById("projectFrequency"),
  metricsGrid: document.getElementById("metricsGrid"),
  trendChart: document.getElementById("trendChart"),
  alertList: document.getElementById("alertList"),
  caseList: document.getElementById("caseList"),
  sourceFeed: document.getElementById("sourceFeed"),
  pipelineSteps: document.getElementById("pipelineSteps"),
  auditList: document.getElementById("auditList"),
  seedProjectsBtn: document.getElementById("seedProjectsBtn"),
  globalScanBtn: document.getElementById("globalScanBtn"),
  tickSchedulerBtn: document.getElementById("tickSchedulerBtn"),
  scanActiveBtn: document.getElementById("scanActiveBtn"),
  createCaseBtn: document.getElementById("createCaseBtn"),
  exportReportBtn: document.getElementById("exportReportBtn"),
  createProjectBtn: document.getElementById("createProjectBtn"),
  views: {
    overview: document.getElementById("overviewView"),
    projects: document.getElementById("projectsView"),
    cases: document.getElementById("casesView"),
    activity: document.getElementById("activityView"),
  },
};

const VIEW_META = {
  overview: {
    title: "Overview",
    subtitle: "View the latest scan summary and critical alerts.",
  },
  projects: {
    title: "Projects",
    subtitle: "Create, open, scan, and delete monitoring programs in one place.",
  },
  cases: {
    title: "Cases",
    subtitle: "Review escalation-ready signal cases for the selected project.",
  },
  activity: {
    title: "Activity",
    subtitle: "Track scheduler behavior, audit history, and signal pipeline logic.",
  },
};

async function apiFetch(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    ...options,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Request failed: ${response.status}`);
  }
  return data;
}

function setNotice(message, isError = false) {
  elements.appNotice.textContent = message;
  elements.appNotice.classList.toggle("is-error", isError);
}

function setLoginMessage(message, isError = false) {
  elements.loginMessage.textContent = message;
  elements.loginMessage.style.color = isError ? "var(--danger)" : "var(--muted)";
}

function setRegisterMessage(message, isError = false) {
  elements.registerMessage.textContent = message;
  elements.registerMessage.style.color = isError ? "var(--danger)" : "var(--muted)";
}

function renderDemoUsers(demoUsers = []) {
  elements.demoUsers.innerHTML = demoUsers.map((user) => `
    <div>
      <strong>${user.role}</strong><br>
      ${user.email} / ${user.password}
    </div>
  `).join("");
}

function selectDefaultSources() {
  Array.from(elements.projectSources.options).forEach((option) => {
    option.selected = ["Reddit", "X", "Patient Forum"].includes(option.value);
  });
}

function showLoginView() {
  elements.loginView.classList.remove("hidden");
  elements.appView.classList.add("hidden");
}

function showAppView() {
  elements.loginView.classList.add("hidden");
  elements.appView.classList.remove("hidden");
}

function switchView(viewName) {
  state.activeView = viewName;
  Object.entries(elements.views).forEach(([name, node]) => {
    node.classList.toggle("hidden", name !== viewName);
  });
  elements.navButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === viewName);
  });
  elements.pageTitle.textContent = VIEW_META[viewName].title;
  elements.pageSubtitle.textContent = VIEW_META[viewName].subtitle;
}

async function checkSession() {
  try {
    const data = await apiFetch("/api/session");
    renderDemoUsers(data.demo_users || []);
    if (data.authenticated) {
      state.authenticated = true;
      state.user = data.session.user;
      showAppView();
      renderUser();
      await loadDashboard();
    } else {
      state.authenticated = false;
      state.user = null;
      showLoginView();
    }
  } catch (error) {
    showLoginView();
    setLoginMessage(error.message, true);
  }
}

function renderUser() {
  elements.userName.textContent = state.user?.name || "User";
  elements.userRole.textContent = state.user?.title || state.user?.role || "";
}

function toggleAuthMode(mode) {
  elements.loginForm.classList.toggle("hidden", mode !== "login");
  elements.registerForm.classList.toggle("hidden", mode !== "register");
}

async function login(event) {
  event.preventDefault();
  try {
    const data = await apiFetch("/api/login", {
      method: "POST",
      body: JSON.stringify({
        email: elements.loginEmail.value.trim(),
        password: elements.loginPassword.value.trim(),
      }),
    });
    state.authenticated = data.authenticated;
    state.user = data.user;
    showAppView();
    renderUser();
    setNotice(`Signed in as ${data.user.name}.`);
    await loadDashboard();
  } catch (error) {
    setLoginMessage(error.message, true);
  }
}

async function register(event) {
  event.preventDefault();
  try {
    const data = await apiFetch("/api/register", {
      method: "POST",
      body: JSON.stringify({
        name: elements.registerName.value.trim(),
        email: elements.registerEmail.value.trim(),
        password: elements.registerPassword.value.trim(),
        role: elements.registerRole.value,
        title: elements.registerTitle.value.trim(),
      }),
    });
    state.authenticated = data.authenticated;
    state.user = data.user;
    showAppView();
    renderUser();
    setNotice(`Account created for ${data.user.name}.`);
    await loadDashboard();
  } catch (error) {
    setRegisterMessage(error.message, true);
  }
}

async function logout() {
  try {
    await apiFetch("/api/logout", { method: "POST", body: "{}" });
    state.authenticated = false;
    state.user = null;
    state.dashboard = null;
    state.activeProjectId = null;
    showLoginView();
    setLoginMessage("Logged out. Use a demo account to continue.");
  } catch (error) {
    setNotice(error.message, true);
  }
}

async function loadDashboard(projectId = state.activeProjectId) {
  if (!state.authenticated) return;
  try {
    const suffix = projectId ? `?projectId=${encodeURIComponent(projectId)}` : "";
    const dashboard = await apiFetch(`/api/dashboard${suffix}`);
    state.dashboard = dashboard;
    state.activeProjectId = dashboard.active_project_id;
    renderDashboard();
  } catch (error) {
    setNotice(error.message, true);
  }
}

function renderDashboard() {
  const dashboard = state.dashboard || {};
  const project = dashboard.active_project;
  const scan = dashboard.active_scan;

  elements.sidebarProjectName.textContent = project?.name || "No active project";
  elements.sidebarProjectMeta.textContent = project
    ? `${project.frequency} monitoring • ${project.sources.join(", ")}`
    : "Choose a project from Projects.";

  elements.activeProjectName.textContent = project?.name || "No active project";
  elements.activeProjectDescription.textContent = project?.description || "Create or select a project from the Projects screen.";
  elements.riskIndexValue.textContent = dashboard.risk_index || 18;
  elements.trendDirection.textContent = scan?.trend_direction || "Stable";

  renderProjects(dashboard.projects || []);
  renderHeroStats(dashboard.hero_stats || []);
  renderScheduler(dashboard.scheduler || {}, scan);
  renderMetrics(dashboard.metrics || []);
  renderTrend(dashboard.history || []);
  renderAlerts(dashboard.alerts || []);
  renderCases(dashboard.cases || []);
  renderFeed(dashboard.processed_posts || []);
  renderPipeline(dashboard.pipeline_steps || []);
  renderAudit(dashboard.audit_events || []);

  setNotice(
    project
      ? `Monitoring ${project.name}. Latest trend: ${scan?.trend_direction || "Stable"}.`
      : "No project selected yet. Start in the Projects section."
  );
}

function renderProjects(projects) {
  if (!projects.length) {
    elements.projectList.innerHTML = `<div class="empty-state">No monitoring projects yet. Create one or load the demo set.</div>`;
    return;
  }

  elements.projectList.innerHTML = "";
  projects.forEach((project) => {
    const fragment = elements.projectTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".project-card");
    const title = fragment.querySelector(".project-title");
    const meta = fragment.querySelector(".project-meta");
    const status = fragment.querySelector(".project-status");
    const description = fragment.querySelector(".project-description");
    const tags = fragment.querySelector(".project-tags");
    const time = fragment.querySelector(".project-time");
    const openBtn = fragment.querySelector(".project-open");
    const scanBtn = fragment.querySelector(".project-scan");
    const deleteBtn = fragment.querySelector(".project-delete");

    title.textContent = project.name;
    meta.textContent = `${project.frequency} • ${project.sources.join(", ")}`;
    status.textContent = project.status;
    description.textContent = project.description || "No description";
    tags.innerHTML = project.keywords.map((keyword) => `<span class="tag">${keyword}</span>`).join("");
    time.textContent = project.next_run_at
      ? `Next run: ${new Date(project.next_run_at).toLocaleString()}`
      : "Next run pending";

    if (project.id === state.activeProjectId) {
      card.classList.add("active");
      openBtn.textContent = "Opened";
    }

    openBtn.addEventListener("click", async () => {
      state.activeProjectId = project.id;
      await loadDashboard(project.id);
      switchView("overview");
    });

    scanBtn.addEventListener("click", async () => {
      state.activeProjectId = project.id;
      await runProjectScan(project.id);
    });

    deleteBtn.addEventListener("click", async () => {
      const confirmed = window.confirm(`Delete "${project.name}"? This removes its scans, alerts, and cases.`);
      if (!confirmed) return;
      await deleteProject(project.id, project.name);
    });

    elements.projectList.appendChild(fragment);
  });
}

function renderHeroStats(stats) {
  if (!stats.length) {
    elements.heroStats.innerHTML = `<div class="empty-state">No stats available yet.</div>`;
    return;
  }
  elements.heroStats.innerHTML = stats.map((item) => `
    <article class="stat-card">
      <strong>${item.value}</strong>
      <p>${item.label}</p>
    </article>
  `).join("");
}

function renderScheduler(scheduler, scan) {
  elements.schedulerStatus.innerHTML = `
    <div><strong>Due projects:</strong> ${scheduler.due_projects || 0}</div>
    <div><strong>Scheduler loop:</strong> ${scheduler.running ? "Running" : "Stopped"}</div>
    <div><strong>Last tick:</strong> ${scheduler.last_tick_at ? new Date(scheduler.last_tick_at).toLocaleString() : "Not yet"}</div>
    <div><strong>Latest summary:</strong> ${scan?.narrative_summary || "No active scan narrative yet."}</div>
  `;
}

function renderMetrics(metrics) {
  if (!metrics.length) {
    elements.metricsGrid.innerHTML = `<div class="empty-state">Run a scan to populate metrics.</div>`;
    return;
  }
  elements.metricsGrid.innerHTML = metrics.map((metric) => `
    <article class="metric-card">
      <p class="eyebrow">${metric.label}</p>
      <strong>${metric.value}</strong>
      <p class="muted">${metric.note}</p>
    </article>
  `).join("");
}

function renderTrend(history) {
  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  if (!history.length) {
    elements.trendChart.innerHTML = `<div class="empty-state">No history yet.</div>`;
    return;
  }
  elements.trendChart.innerHTML = history.map((value, index) => `
    <div class="trend-column">
      <div class="trend-bar" style="height:${value * 1.8}px"></div>
      <strong>${value}</strong>
      <span class="muted">${labels[index]}</span>
    </div>
  `).join("");
}

function renderAlerts(alerts) {
  if (!alerts.length) {
    elements.alertList.innerHTML = `<div class="empty-state">No alert-grade signals yet.</div>`;
    return;
  }
  elements.alertList.innerHTML = alerts.map((alert) => `
    <article class="alert-card">
      <div class="card-top">
        <strong>${alert.title}</strong>
        <span class="severity-badge severity-${alert.severity.toLowerCase()}">${alert.severity}</span>
      </div>
      <p class="muted">${alert.summary}</p>
      <div class="tag-row">
        <span class="tag">${Math.round(alert.confidence * 100)}% confidence</span>
        <span class="tag">Anomaly ${Math.round(alert.anomaly_score * 100)}</span>
        <span class="tag">Trend ${Math.round(alert.trend_score * 100)}</span>
      </div>
      <p><strong>Why flagged:</strong> ${alert.explainability.join(" | ")}</p>
    </article>
  `).join("");
}

function renderCases(cases) {
  if (!cases.length) {
    elements.caseList.innerHTML = `<div class="empty-state">No open cases yet.</div>`;
    return;
  }
  elements.caseList.innerHTML = cases.map((item) => `
    <article class="case-card">
      <div class="card-top">
        <strong>${item.alert_title}</strong>
        <span class="severity-badge severity-${item.severity.toLowerCase()}">${item.status}</span>
      </div>
      <p class="muted">${item.summary}</p>
      <p class="muted">Created ${new Date(item.created_at).toLocaleString()}</p>
    </article>
  `).join("");
}

function renderFeed(posts) {
  if (!posts.length) {
    elements.sourceFeed.innerHTML = `<div class="empty-state">No processed posts yet.</div>`;
    return;
  }
  elements.sourceFeed.innerHTML = posts.map((post) => `
    <article class="feed-card">
      <div class="card-top">
        <div>
          <p class="eyebrow">${post.source}</p>
          <strong>${post.author}</strong>
        </div>
        <span class="severity-badge severity-${post.severity.toLowerCase()}">${post.severity}</span>
      </div>
      <p class="muted">${post.timestamp} • ${Math.round(post.confidence * 100)}% confidence • novelty ${Math.round(post.novelty_score * 100)}</p>
      <div class="tag-row">
        ${post.entities.drugs.concat(post.entities.symptoms).map((entity) => `<span class="tag">${entity}</span>`).join("")}
      </div>
      <p><strong>Relations:</strong> ${post.relationships.map((relation) => `${relation.drug} -> ${relation.symptom}`).join(", ") || "No explicit relation"}</p>
      <blockquote>${post.masked_text}</blockquote>
    </article>
  `).join("");
}

function renderPipeline(steps) {
  elements.pipelineSteps.innerHTML = steps.map((step, index) => `
    <article class="pipeline-card">
      <p class="eyebrow">Step ${index + 1}</p>
      <strong>${step.title}</strong>
      <p class="muted">${step.text}</p>
    </article>
  `).join("");
}

function renderAudit(events) {
  if (!events.length) {
    elements.auditList.innerHTML = `<div class="empty-state">No audit activity yet.</div>`;
    return;
  }
  elements.auditList.innerHTML = events.map((event) => `
    <article class="audit-card">
      <strong>${event.action.replaceAll("_", " ")}</strong>
      <p class="muted">${event.actor_name || "System"} • ${event.entity_type} • ${new Date(event.created_at).toLocaleString()}</p>
    </article>
  `).join("");
}

async function createProject() {
  try {
    const payload = {
      name: elements.projectName.value.trim(),
      description: elements.projectDescription.value.trim(),
      keywords: elements.projectKeywords.value.split(",").map((item) => item.trim()).filter(Boolean),
      sources: Array.from(elements.projectSources.selectedOptions).map((option) => option.value),
      frequency: elements.projectFrequency.value,
    };
    const project = await apiFetch("/api/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    elements.projectForm.reset();
    selectDefaultSources();
    state.activeProjectId = project.id;
    await loadDashboard(project.id);
    switchView("projects");
    setNotice(`Created project ${project.name}.`);
  } catch (error) {
    setNotice(error.message, true);
  }
}

async function seedProjects() {
  try {
    await apiFetch("/api/projects/seed", { method: "POST", body: "{}" });
    await loadDashboard();
    switchView("projects");
  } catch (error) {
    setNotice(error.message, true);
  }
}

async function runProjectScan(projectId = state.activeProjectId) {
  if (!projectId) {
    setNotice("Choose a project before running a scan.", true);
    return;
  }
  try {
    await apiFetch(`/api/projects/${projectId}/scan`, { method: "POST", body: "{}" });
    state.activeProjectId = projectId;
    await loadDashboard(projectId);
    setNotice("Project scan completed.");
  } catch (error) {
    setNotice(error.message, true);
  }
}

async function deleteProject(projectId, projectName) {
  try {
    await apiFetch(`/api/projects/${projectId}`, { method: "DELETE" });
    if (state.activeProjectId === projectId) {
      state.activeProjectId = null;
    }
    await loadDashboard();
    switchView("projects");
    setNotice(`Deleted project ${projectName}.`);
  } catch (error) {
    setNotice(error.message, true);
  }
}

async function runGlobalScan() {
  try {
    await apiFetch("/api/scans/global", { method: "POST", body: "{}" });
    await loadDashboard(state.activeProjectId);
  } catch (error) {
    setNotice(error.message, true);
  }
}

async function tickScheduler() {
  try {
    await apiFetch("/api/scheduler/tick", { method: "POST", body: "{}" });
    await loadDashboard(state.activeProjectId);
  } catch (error) {
    setNotice(error.message, true);
  }
}

async function createCaseFromTopAlert() {
  const alert = state.dashboard?.alerts?.[0];
  if (!alert || !state.activeProjectId) {
    setNotice("No alert available to create a case from.", true);
    return;
  }
  try {
    await apiFetch("/api/cases", {
      method: "POST",
      body: JSON.stringify({
        project_id: state.activeProjectId,
        alert_title: alert.title,
        severity: alert.severity,
        summary: alert.summary,
        status: "Open",
        scan_id: state.dashboard.active_scan?.id,
      }),
    });
    await loadDashboard(state.activeProjectId);
    switchView("cases");
  } catch (error) {
    setNotice(error.message, true);
  }
}

async function exportReport() {
  if (!state.activeProjectId) {
    setNotice("Choose a project before exporting a report.", true);
    return;
  }
  try {
    const report = await apiFetch(`/api/reports/projects/${state.activeProjectId}`);
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.project.name.replaceAll(" ", "-").toLowerCase()}-report.json`;
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Project report exported.");
  } catch (error) {
    setNotice(error.message, true);
  }
}

elements.loginForm.addEventListener("submit", login);
elements.registerForm.addEventListener("submit", register);
elements.logoutBtn.addEventListener("click", logout);
elements.showRegisterBtn.addEventListener("click", () => {
  toggleAuthMode("register");
  setRegisterMessage("Create an account to sign in with your own email.");
});
elements.showLoginBtn.addEventListener("click", () => {
  toggleAuthMode("login");
  setLoginMessage("Use a demo account or your own account to continue.");
});
elements.seedProjectsBtn.addEventListener("click", seedProjects);
elements.globalScanBtn.addEventListener("click", runGlobalScan);
elements.tickSchedulerBtn.addEventListener("click", tickScheduler);
elements.scanActiveBtn.addEventListener("click", () => runProjectScan());
elements.createCaseBtn.addEventListener("click", createCaseFromTopAlert);
elements.exportReportBtn.addEventListener("click", exportReport);
elements.createProjectBtn.addEventListener("click", createProject);
elements.navButtons.forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.view));
});

elements.loginEmail.value = "safety.lead@medsignal.ai";
elements.loginPassword.value = "demo123";
selectDefaultSources();
switchView("overview");
toggleAuthMode("login");
checkSession();
