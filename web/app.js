const state = {
  user: null,
  data: null,
  authMode: "signin",
  authRole: "student",
  activeTab: "overview",
  sidebarOpen: false,
  floatingChatOpen: false,
  chatHistory: [
    {
      sender: "bot",
      text: "Hello! I am CampusGenie AI. Ask me about attendance, fees, quizzes, technical competency, bus routes, events, notices, or Java OOP architecture."
    }
  ],
  activeQuiz: null,
  quizAnswers: [],
  quizResult: null,
  attendanceDraft: {},
  attendanceSubject: "Java OOP",
  studentSearch: "",
  noticeFilter: "All",
  eventFilter: "All"
};

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toast(msg, type = "info") {
  const container = document.getElementById("toast-container");
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

async function api(url, method = "GET", body = null) {
  const opts = { method, headers: { "Content-Type": "application/json" } };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || "Request failed");
  }
  return json;
}

function refreshCurrentUserFromState() {
  if (!state.user || !state.data) return;
  const all = [...state.data.students, ...state.data.faculty, ...state.data.admins];
  const fresh = all.find((u) => u.id === state.user.id);
  if (fresh) {
    state.user = fresh;
    sessionStorage.setItem("campus_user", JSON.stringify(fresh));
  }
}

async function init() {
  try {
    state.data = await api("/api/state");
    const saved = sessionStorage.getItem("campus_user");
    if (saved) {
      state.user = JSON.parse(saved);
      refreshCurrentUserFromState();
    }
  } catch (err) {
    toast("Unable to connect to campus server: " + err.message, "error");
  }
  render();
}

function signOut() {
  state.user = null;
  state.activeTab = "overview";
  state.activeQuiz = null;
  state.quizResult = null;
  state.floatingChatOpen = false;
  sessionStorage.removeItem("campus_user");
  render();
}

function getNavItems(role) {
  if (role === "student") {
    return [
      { id: "overview", label: "Dashboard Overview", icon: "📊" },
      { id: "details", label: "Student Details", icon: "🪪" },
      { id: "attendance", label: "Attendance", icon: "✅" },
      { id: "quiz", label: "Quizzes", icon: "📝" },
      { id: "competency", label: "Technical Competency", icon: "💻" },
      { id: "fees", label: "Fee & Receipts", icon: "💳" },
      { id: "bus", label: "Bus System", icon: "🚌" },
      { id: "events", label: "Campus Events", icon: "🎉" },
      { id: "notices", label: "Notices", icon: "📢" },
      { id: "chatbot", label: "AI Chatbot", icon: "🤖" }
    ];
  }
  if (role === "faculty") {
    return [
      { id: "overview", label: "Faculty Overview", icon: "📊" },
      { id: "details", label: "Faculty Details", icon: "🪪" },
      { id: "attendance-taking", label: "Attendance Taking", icon: "✅" },
      { id: "students", label: "Students & Add Student", icon: "🎓" },
      { id: "quizzes", label: "Quizzes & Scores", icon: "📝" },
      { id: "events", label: "Events", icon: "🎉" },
      { id: "notices", label: "Notices", icon: "📢" },
      { id: "timetable", label: "Class Timetable", icon: "📅" },
      { id: "chatbot", label: "AI Chatbot", icon: "🤖" }
    ];
  }
  return [
    { id: "overview", label: "Admin Overview", icon: "📊" },
    { id: "details", label: "Admin Details", icon: "🛡️" },
    { id: "manage-students", label: "Manage Students", icon: "🎓" },
    { id: "manage-faculty", label: "Manage Faculty", icon: "👩‍🏫" },
    { id: "fees", label: "Fee & Finance", icon: "💳" },
    { id: "bus", label: "Bus Fleet Control", icon: "🚌" },
    { id: "attendance", label: "Attendance Oversight", icon: "✅" },
    { id: "events", label: "Events Management", icon: "🎉" },
    { id: "notices", label: "Notices Management", icon: "📢" },
    { id: "oop", label: "Java OOP Architecture", icon: "☕" },
    { id: "chatbot", label: "AI Chatbot", icon: "🤖" }
  ];
}

function render() {
  const root = document.getElementById("app");
  if (!state.user) {
    root.innerHTML = renderAuthPage();
    attachAuthHandlers();
    return;
  }

  const navItems = getNavItems(state.user.role);
  if (!navItems.some((n) => n.id === state.activeTab)) {
    state.activeTab = "overview";
  }

  const initials = state.user.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  root.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar ${state.sidebarOpen ? "open" : ""}">
        <div class="sidebar-brand">
          <div class="brand-logo">CS</div>
          <div>
            <strong>CampusSphere</strong>
            <span>${esc(state.user.role.toUpperCase())} PORTAL</span>
          </div>
        </div>
        <nav class="nav-list">
          ${navItems
            .map(
              (n) => `
              <button class="nav-item ${state.activeTab === n.id ? "active" : ""}" data-tab="${n.id}">
                <span>${n.icon}</span>
                <span>${esc(n.label)}</span>
              </button>
            `
            )
            .join("")}
        </nav>
        <div class="sidebar-footer">
          <div class="user-mini">
            <div class="avatar">${esc(initials)}</div>
            <div style="min-width:0">
              <div style="font-weight:700;font-size:.88rem;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(state.user.name)}</div>
              <div style="font-size:.75rem;color:#94a3b8">${esc(state.user.department)} • ${esc(state.user.rollNo || state.user.employeeId || state.user.adminId)}</div>
            </div>
          </div>
          <button id="logout-btn" class="btn btn-danger btn-sm btn-block">Sign Out</button>
        </div>
      </aside>
      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button id="mobile-menu-btn" class="mobile-menu-btn">☰</button>
            <div class="topbar-title">
              <h2>${esc(navItems.find((n) => n.id === state.activeTab)?.label || "Dashboard")}</h2>
              <p>Signed in as <strong>${esc(state.user.name)}</strong> (${esc(state.user.role.toUpperCase())})</p>
            </div>
          </div>
          <div class="topbar-actions">
            <span class="badge badge-primary">${state.data?.students.length || 0} Students • ${state.data?.faculty.length || 0} Faculty</span>
            <button id="quick-chat-btn" class="btn btn-secondary btn-sm">🤖 CampusGenie AI</button>
          </div>
        </header>
        <main class="content">
          ${renderActiveView()}
        </main>
      </div>
    </div>
    ${state.activeTab !== "chatbot" ? renderFloatingChat() : ""}
  `;

  attachDashboardHandlers();
}

function renderAuthPage() {
  const stuCount = state.data?.students.length || 12;
  const facCount = state.data?.faculty.length || 5;
  const busCount = state.data?.busRoutes.length || 4;
  const isSignup = state.authMode === "signup";
  const role = state.authRole;

  let roleExtraFields = "";
  if (isSignup) {
    if (role === "student") {
      roleExtraFields = `
        <div class="form-group">
          <label>Roll Number</label>
          <input class="form-control" name="rollNo" placeholder="e.g. 24CS099" required />
        </div>
        <div class="form-group">
          <label>Semester</label>
          <select class="form-control" name="semester">
            ${[1, 2, 3, 4, 5, 6, 7, 8].map((s) => `<option value="${s}">Semester ${s}</option>`).join("")}
          </select>
        </div>
        <div class="form-group full">
          <label>Campus Bus Route (Optional)</label>
          <select class="form-control" name="busRouteId">
            <option value="">No Bus Pass</option>
            ${(state.data?.busRoutes || []).map((b) => `<option value="${b.id}">${esc(b.routeNumber)} — ${esc(b.routeName)} (${esc(b.departureTime)})</option>`).join("")}
          </select>
        </div>
      `;
    } else if (role === "faculty") {
      roleExtraFields = `
        <div class="form-group">
          <label>Employee ID</label>
          <input class="form-control" name="employeeId" placeholder="e.g. FAC109" required />
        </div>
        <div class="form-group">
          <label>Designation</label>
          <input class="form-control" name="designation" value="Assistant Professor" required />
        </div>
        <div class="form-group full">
          <label>Primary Subject</label>
          <input class="form-control" name="subject" placeholder="e.g. Java OOP" required />
        </div>
      `;
    } else {
      roleExtraFields = `
        <div class="form-group">
          <label>Admin ID</label>
          <input class="form-control" name="adminId" placeholder="e.g. ADM003" required />
        </div>
        <div class="form-group">
          <label>Official Title</label>
          <input class="form-control" name="title" value="Campus Administrator" required />
        </div>
      `;
    }
  }

  return `
    <div class="auth-page">
      <section class="auth-hero">
        <div class="brand-badge">
          <div class="brand-logo">CS</div>
          <span>CampusSphere ERP</span>
        </div>
        <div class="hero-copy">
          <h1>Smart College Campus Management Portal</h1>
          <p>Unified Student, Faculty, and Admin dashboards with live attendance taking, interactive quizzes, technical competency tracking, fee payments, bus routes, events, notices, and CampusGenie AI — backed by Java OOP architecture.</p>
          <div class="hero-stats">
            <div class="hero-stat-card"><strong>${stuCount}</strong><span>Enrolled Students</span></div>
            <div class="hero-stat-card"><strong>${facCount}</strong><span>Active Faculty</span></div>
            <div class="hero-stat-card"><strong>${busCount}</strong><span>Campus Bus Routes</span></div>
          </div>
        </div>
        <div class="demo-box">
          <h3>Instant Demo Sign-In (Click Any Role)</h3>
          <div class="demo-buttons">
            <button class="demo-pill" data-demo-email="aarav@campus.edu" data-demo-pass="pass123" data-demo-role="student">🎓 Student (Aarav Sharma)</button>
            <button class="demo-pill" data-demo-email="kavita@campus.edu" data-demo-pass="pass123" data-demo-role="faculty">👩‍🏫 Faculty (Dr. Kavita Rao)</button>
            <button class="demo-pill" data-demo-email="admin@campus.edu" data-demo-pass="admin123" data-demo-role="admin">🛡️ Admin (Dr. Sanjay)</button>
          </div>
        </div>
      </section>

      <section class="auth-panel">
        <div class="auth-card">
          <div class="auth-tabs">
            <button class="auth-tab ${!isSignup ? "active" : ""}" data-auth-mode="signin">Sign In</button>
            <button class="auth-tab ${isSignup ? "active" : ""}" data-auth-mode="signup">Sign Up</button>
          </div>

          <h2 style="margin-bottom:4px">${isSignup ? "Create Campus Account" : "Welcome Back"}</h2>
          <p class="muted" style="margin-bottom:16px">${isSignup ? "Register as a Student, Faculty member, or Administrator." : "Choose your portal role and sign in with your credentials."}</p>

          <div class="role-selector">
            <button type="button" class="role-chip ${role === "student" ? "active" : ""}" data-auth-role="student">🎓 Student</button>
            <button type="button" class="role-chip ${role === "faculty" ? "active" : ""}" data-auth-role="faculty">👩‍🏫 Faculty</button>
            <button type="button" class="role-chip ${role === "admin" ? "active" : ""}" data-auth-role="admin">🛡️ Admin</button>
          </div>

          <form id="auth-form">
            <div class="form-grid">
              ${isSignup ? `
                <div class="form-group full">
                  <label>Full Name</label>
                  <input class="form-control" name="name" placeholder="Enter your full name" required />
                </div>
              ` : ""}
              <div class="form-group full">
                <label>Campus Email</label>
                <input class="form-control" type="email" name="email" placeholder="${role === "student" ? "aarav@campus.edu" : role === "faculty" ? "kavita@campus.edu" : "admin@campus.edu"}" required />
              </div>
              <div class="form-group ${isSignup ? "" : "full"}">
                <label>Password</label>
                <input class="form-control" type="password" name="password" placeholder="Enter password" required />
              </div>
              ${isSignup ? `
                <div class="form-group">
                  <label>Department</label>
                  <select class="form-control" name="department">
                    <option>CSE</option><option>AIML</option><option>ECE</option><option>IT</option><option>MECH</option><option>Administration</option>
                  </select>
                </div>
                <div class="form-group full">
                  <label>Phone Number</label>
                  <input class="form-control" name="phone" placeholder="+91 98765 00000" required />
                </div>
                ${roleExtraFields}
              ` : ""}
            </div>
            <div style="margin-top:18px">
              <button type="submit" class="btn btn-primary btn-block">${isSignup ? "Create Account & Enter Dashboard" : "Sign In to Dashboard"}</button>
            </div>
          </form>
        </div>
      </section>
    </div>
  `;
}

function renderActiveView() {
  const role = state.user.role;
  const tab = state.activeTab;

  if (tab === "chatbot") return renderChatbotPage();
  if (tab === "events") return renderEventsPage(role !== "student");
  if (tab === "notices") return renderNoticesPage(role !== "student");

  if (role === "student") {
    switch (tab) {
      case "overview": return renderStudentOverview();
      case "details": return renderStudentDetails();
      case "attendance": return renderStudentAttendance();
      case "quiz": return renderStudentQuiz();
      case "competency": return renderStudentCompetency();
      case "fees": return renderStudentFees();
      case "bus": return renderStudentBus();
    }
  }

  if (role === "faculty") {
    switch (tab) {
      case "overview": return renderFacultyOverview();
      case "details": return renderFacultyDetails();
      case "attendance-taking": return renderFacultyAttendanceTaking();
      case "students": return renderFacultyStudents();
      case "quizzes": return renderFacultyQuizzes();
      case "timetable": return renderFacultyTimetable();
    }
  }

  if (role === "admin") {
    switch (tab) {
      case "overview": return renderAdminOverview();
      case "details": return renderAdminDetails();
      case "manage-students": return renderAdminManageStudents();
      case "manage-faculty": return renderAdminManageFaculty();
      case "fees": return renderAdminFees();
      case "bus": return renderAdminBus();
      case "attendance": return renderAdminAttendance();
      case "oop": return renderOopArchitecture();
    }
  }
  return "";
}

/* ================= STUDENT VIEWS ================= */
function renderStudentOverview() {
  const s = state.user;
  const attPct = s.attendancePct;
  const fee = s.feeSummary;
  const rsvpCount = state.data.events.filter((e) => e.registeredIds.includes(s.id)).length;

  return `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Overall Attendance</div>
        <div class="kpi-value" style="color:${attPct >= 75 ? "var(--success)" : "var(--danger)"}">${attPct}%</div>
        <div class="kpi-sub">${attPct >= 75 ? "Meets 75% exam eligibility" : "Below 75% — attend upcoming classes"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Technical Competency</div>
        <div class="kpi-value" style="color:var(--primary)">${s.techScore}/100</div>
        <div class="kpi-sub">${s.competency.codingProblemsSolved} coding problems solved</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Pending Fee Balance</div>
        <div class="kpi-value" style="color:${fee.pendingAmount === 0 ? "var(--success)" : "var(--warning)"}">₹${fee.pendingAmount.toLocaleString()}</div>
        <div class="kpi-sub">Status: ${esc(fee.status)} (Total ₹${fee.totalFee.toLocaleString()})</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Events & Quizzes</div>
        <div class="kpi-value">${rsvpCount} / ${state.data.quizzes.length}</div>
        <div class="kpi-sub">${rsvpCount} registered events • ${state.data.quizzes.length} quizzes</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3>Subject Attendance Snapshot</h3>
          <button class="btn btn-secondary btn-sm" data-nav="attendance">View Details</button>
        </div>
        ${Object.entries(s.attendance.subjects)
          .map(([subj, st]) => {
            const pct = st.total ? Math.round((st.attended / st.total) * 100) : 100;
            const cls = pct >= 75 ? "success" : pct >= 65 ? "warning" : "danger";
            return `
              <div style="margin-bottom:14px">
                <div style="display:flex;justify-content:space-between;font-size:.88rem;margin-bottom:5px">
                  <strong>${esc(subj)}</strong>
                  <span>${st.attended}/${st.total} (${pct}%)</span>
                </div>
                <div class="progress-track"><div class="progress-fill ${cls}" style="width:${pct}%"></div></div>
              </div>
            `;
          })
          .join("")}
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Latest Campus Notices</h3>
          <button class="btn btn-secondary btn-sm" data-nav="notices">All Notices</button>
        </div>
        ${state.data.notices
          .slice(0, 3)
          .map(
            (n) => `
            <div style="padding:10px 0;border-bottom:1px solid var(--border)">
              <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px">
                <strong>${esc(n.title)}</strong>
                <span class="badge ${n.priority === "Urgent" ? "badge-danger" : n.priority === "Important" ? "badge-warning" : "badge-neutral"}">${esc(n.priority)}</span>
              </div>
              <p class="muted">${esc(n.body)}</p>
            </div>
          `
          )
          .join("")}
      </div>
    </div>
  `;
}

function renderStudentDetails() {
  const s = state.user;
  const bus = state.data.busRoutes.find((b) => b.id === s.busRouteId);
  return `
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3>Academic & Student Profile</h3>
          <span class="badge badge-primary">${esc(s.rollNo)}</span>
        </div>
        <div class="kv-grid">
          <div class="kv-item"><span>Full Name</span><strong>${esc(s.name)}</strong></div>
          <div class="kv-item"><span>Email</span><strong>${esc(s.email)}</strong></div>
          <div class="kv-item"><span>Department</span><strong>${esc(s.department)}</strong></div>
          <div class="kv-item"><span>Semester & CGPA</span><strong>Sem ${s.semester} • ${s.cgpa} CGPA</strong></div>
          <div class="kv-item"><span>Faculty Mentor</span><strong>${esc(s.mentorName)}</strong></div>
          <div class="kv-item"><span>Blood Group</span><strong>${esc(s.bloodGroup)}</strong></div>
          <div class="kv-item"><span>Phone</span><strong>${esc(s.phone)}</strong></div>
          <div class="kv-item"><span>Bus Pass</span><strong>${bus ? esc(bus.routeNumber + " — " + bus.routeName) : "Not Enrolled"}</strong></div>
          <div class="kv-item" style="grid-column:1/-1"><span>Address</span><strong>${esc(s.address)}</strong></div>
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>Update Contact Information</h3></div>
        <form id="student-profile-form">
          <div class="form-group">
            <label>Phone Number</label>
            <input class="form-control" name="phone" value="${esc(s.phone)}" required />
          </div>
          <div class="form-group">
            <label>Blood Group</label>
            <input class="form-control" name="bloodGroup" value="${esc(s.bloodGroup)}" required />
          </div>
          <div class="form-group">
            <label>Residential Address</label>
            <textarea class="form-control" name="address" rows="3" required>${esc(s.address)}</textarea>
          </div>
          <button type="submit" class="btn btn-primary">Save Profile Changes</button>
        </form>
      </div>
    </div>
  `;
}

function renderStudentAttendance() {
  const s = state.user;
  return `
    <div class="card">
      <div class="card-header">
        <h3>Subject-Wise Attendance Breakdown</h3>
        <span class="badge ${s.attendancePct >= 75 ? "badge-success" : "badge-danger"}">Overall: ${s.attendancePct}%</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Subject</th><th>Classes Attended</th><th>Total Classes</th><th>Percentage</th><th>Eligibility</th></tr></thead>
          <tbody>
            ${Object.entries(s.attendance.subjects)
              .map(([subj, st]) => {
                const pct = st.total ? ((st.attended / st.total) * 100).toFixed(1) : "100.0";
                return `
                  <tr>
                    <td><strong>${esc(subj)}</strong></td>
                    <td>${st.attended}</td>
                    <td>${st.total}</td>
                    <td><strong>${pct}%</strong></td>
                    <td><span class="badge ${pct >= 75 ? "badge-success" : "badge-danger"}">${pct >= 75 ? "Eligible" : "Shortage"}</span></td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <div class="card-header"><h3>Recent Attendance Session Log</h3></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Subject</th><th>Status</th></tr></thead>
          <tbody>
            ${(s.attendance.history || []).length
              ? s.attendance.history
                  .map(
                    (h) => `
                  <tr>
                    <td>${esc(h.date)}</td>
                    <td>${esc(h.subject)}</td>
                    <td><span class="badge ${h.status === "Present" ? "badge-success" : "badge-danger"}">${esc(h.status)}</span></td>
                  </tr>
                `
                  )
                  .join("")
              : `<tr><td colspan="3" class="muted">No recent logs yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderStudentQuiz() {
  if (state.activeQuiz) {
    const qz = state.activeQuiz;
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3>${esc(qz.title)}</h3>
            <p class="muted">${esc(qz.subject)} • ${qz.questions.length} Questions • ${qz.durationMinutes} mins</p>
          </div>
          <button class="btn btn-secondary btn-sm" id="cancel-quiz-btn">Back to Quizzes</button>
        </div>
        <form id="quiz-submit-form">
          ${qz.questions
            .map(
              (q, qi) => `
              <div style="margin-bottom:20px;padding-bottom:14px;border-bottom:1px solid var(--border)">
                <p style="font-weight:700;margin-bottom:10px">Q${qi + 1}. ${esc(q.prompt)}</p>
                ${q.options
                  .map(
                    (opt, oi) => `
                    <button type="button" class="quiz-option ${state.quizAnswers[qi] === oi ? "selected" : ""}" data-q="${qi}" data-opt="${oi}">
                      <span>${String.fromCharCode(65 + oi)}.</span>
                      <span>${esc(opt)}</span>
                    </button>
                  `
                  )
                  .join("")}
              </div>
            `
            )
            .join("")}
          <button type="submit" class="btn btn-primary">Submit Quiz & View Score</button>
        </form>
      </div>
    `;
  }

  return `
    ${
      state.quizResult
        ? `<div class="card" style="border-color:var(--success);background:var(--success-soft)">
            <h3>Quiz Submitted: ${esc(state.quizResult.quizTitle)}</h3>
            <p style="margin-top:6px">You scored <strong>${state.quizResult.score} / ${state.quizResult.total}</strong> (${Math.round((state.quizResult.score / state.quizResult.total) * 100)}%) on ${esc(state.quizResult.submittedAt)}.</p>
          </div>`
        : ""
    }
    <div class="grid-3">
      ${state.data.quizzes
        .map((qz) => {
          const myAttempt = qz.attempts.find((a) => a.studentId === state.user.id);
          return `
            <div class="card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
                  <span class="badge badge-primary">${esc(qz.subject)}</span>
                  <span class="muted">${qz.durationMinutes} min</span>
                </div>
                <h3 style="margin-bottom:6px">${esc(qz.title)}</h3>
                <p class="muted" style="margin-bottom:12px">${qz.questions.length} MCQs • By ${esc(qz.createdBy)}</p>
                ${myAttempt ? `<p style="margin-bottom:12px"><span class="badge badge-success">Last Score: ${myAttempt.score}/${myAttempt.total}</span></p>` : ""}
              </div>
              <button class="btn btn-primary btn-sm start-quiz-btn" data-quiz-id="${qz.id}">${myAttempt ? "Retake Quiz" : "Start Quiz"}</button>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderStudentCompetency() {
  const s = state.user;
  const c = s.competency;
  return `
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">Competency Index</div>
        <div class="kpi-value" style="color:var(--primary)">${s.techScore}/100</div>
        <div class="kpi-sub">Tier: ${s.techScore >= 85 ? "Architect" : s.techScore >= 70 ? "Proficient" : "Developing"}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Coding Problems</div>
        <div class="kpi-value">${c.codingProblemsSolved}</div>
        <div class="kpi-sub">DSA & Java OOP Practice</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Certifications</div>
        <div class="kpi-value">${c.certifications.length}</div>
        <div class="kpi-sub">Verified credentials</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Projects</div>
        <div class="kpi-value">${c.projects.length}</div>
        <div class="kpi-sub">${esc(c.facultyEndorsement)}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3>Technical Skill Proficiency</h3></div>
        ${Object.entries(c.skills)
          .map(
            ([skill, val]) => `
            <div style="margin-bottom:14px">
              <div style="display:flex;justify-content:space-between;font-size:.88rem;margin-bottom:5px">
                <strong>${esc(skill)}</strong>
                <span>${val}%</span>
              </div>
              <div class="progress-track"><div class="progress-fill ${val >= 80 ? "success" : ""}" style="width:${val}%"></div></div>
            </div>
          `
          )
          .join("")}
        <h4 style="margin:18px 0 8px">Certifications & Projects</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px">
          ${c.certifications.map((cert) => `<span class="badge badge-primary">🏅 ${esc(cert)}</span>`).join("") || `<span class="muted">No certifications added yet.</span>`}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px">
          ${c.projects.map((p) => `<span class="badge badge-success">🚀 ${esc(p)}</span>`).join("") || `<span class="muted">No projects added yet.</span>`}
        </div>
      </div>

      <div class="card">
        <div class="card-header"><h3>Update Technical Competency</h3></div>
        <form id="competency-update-form">
          <div class="form-grid">
            <div class="form-group">
              <label>Skill Name</label>
              <input class="form-control" name="skillName" placeholder="e.g. Spring Boot" />
            </div>
            <div class="form-group">
              <label>Proficiency (0-100)</label>
              <input class="form-control" type="number" min="0" max="100" name="skillScore" placeholder="85" />
            </div>
            <div class="form-group full">
              <label>Add Certification</label>
              <input class="form-control" name="certification" placeholder="e.g. AWS Cloud Practitioner" />
            </div>
            <div class="form-group full">
              <label>Add Project</label>
              <input class="form-control" name="project" placeholder="e.g. Distributed Campus Bus Tracker" />
            </div>
            <div class="form-group full">
              <label>Total Coding Problems Solved</label>
              <input class="form-control" type="number" min="0" name="codingProblemsSolved" value="${c.codingProblemsSolved}" />
            </div>
          </div>
          <div style="margin-top:14px">
            <button type="submit" class="btn btn-primary">Save Competency Update</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderStudentFees() {
  const s = state.user;
  const f = s.fees;
  const summ = s.feeSummary;
  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Total Fee</div><div class="kpi-value">₹${summ.totalFee.toLocaleString()}</div><div class="kpi-sub">Academic Year 2026</div></div>
      <div class="kpi-card"><div class="kpi-label">Amount Paid</div><div class="kpi-value" style="color:var(--success)">₹${summ.paidAmount.toLocaleString()}</div><div class="kpi-sub">${f.receipts.length} payment(s)</div></div>
      <div class="kpi-card"><div class="kpi-label">Pending Balance</div><div class="kpi-value" style="color:${summ.pendingAmount ? "var(--danger)" : "var(--success)"}">₹${summ.pendingAmount.toLocaleString()}</div><div class="kpi-sub">Status: ${esc(summ.status)}</div></div>
      <div class="kpi-card"><div class="kpi-label">Transport Fee</div><div class="kpi-value">₹${f.busFee.toLocaleString()}</div><div class="kpi-sub">${s.busRouteId ? "Bus Pass Active" : "No Bus Pass"}</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3>Fee Breakdown & Online Payment</h3></div>
        <div class="kv-grid" style="margin-bottom:16px">
          <div class="kv-item"><span>Tuition Fee</span><strong>₹${f.tuitionFee.toLocaleString()}</strong></div>
          <div class="kv-item"><span>Lab & Library</span><strong>₹${f.labFee.toLocaleString()}</strong></div>
          <div class="kv-item"><span>Examination Fee</span><strong>₹${f.examFee.toLocaleString()}</strong></div>
          <div class="kv-item"><span>Campus Bus Fee</span><strong>₹${f.busFee.toLocaleString()}</strong></div>
        </div>
        ${
          summ.pendingAmount > 0
            ? `<form id="fee-pay-form">
                <div class="form-grid">
                  <div class="form-group">
                    <label>Amount to Pay (₹)</label>
                    <input class="form-control" type="number" min="100" max="${summ.pendingAmount}" name="amount" value="${summ.pendingAmount}" required />
                  </div>
                  <div class="form-group">
                    <label>Payment Method</label>
                    <select class="form-control" name="method">
                      <option>UPI Instant</option><option>Debit / Credit Card</option><option>NetBanking</option>
                    </select>
                  </div>
                </div>
                <div style="margin-top:14px">
                  <button type="submit" class="btn btn-success">Pay Fee Now</button>
                </div>
              </form>`
            : `<div class="badge badge-success" style="padding:10px 14px;font-size:.9rem">✅ All semester fees are fully paid!</div>`
        }
      </div>

      <div class="card">
        <div class="card-header"><h3>Payment Receipts</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Receipt ID</th><th>Date</th><th>Method</th><th>Amount</th></tr></thead>
            <tbody>
              ${f.receipts.length
                ? f.receipts
                    .map(
                      (r) => `
                    <tr>
                      <td><strong>${esc(r.receiptId)}</strong></td>
                      <td>${esc(r.date)}</td>
                      <td>${esc(r.method)}</td>
                      <td><strong>₹${Number(r.amount).toLocaleString()}</strong></td>
                    </tr>
                  `
                    )
                    .join("")
                : `<tr><td colspan="4" class="muted">No receipts yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderStudentBus() {
  const s = state.user;
  const current = state.data.busRoutes.find((b) => b.id === s.busRouteId);
  return `
    <div class="card">
      <div class="card-header">
        <h3>My Campus Bus Pass</h3>
        <span class="badge ${current ? "badge-success" : "badge-neutral"}">${current ? "Active: " + esc(current.routeNumber) : "Not Enrolled"}</span>
      </div>
      ${
        current
          ? `<p>Assigned to <strong>${esc(current.routeNumber)} — ${esc(current.routeName)}</strong> • Departs at <strong>${esc(current.departureTime)}</strong> • Driver: ${esc(current.driverName)} (${esc(current.driverPhone)})</p>`
          : `<p class="muted">Select any route below to activate your semester bus pass.</p>`
      }
    </div>

    <div class="grid-2">
      ${state.data.busRoutes
        .map((b) => {
          const isMine = b.id === s.busRouteId;
          const fillPct = Math.round((b.occupiedSeats / b.capacity) * 100);
          return `
            <div class="card" style="margin-bottom:0">
              <div class="card-header">
                <div>
                  <h3>🚌 ${esc(b.routeNumber)} — ${esc(b.routeName)}</h3>
                  <p class="muted">Departs ${esc(b.departureTime)} • Driver: ${esc(b.driverName)} (${esc(b.driverPhone)})</p>
                </div>
                <span class="badge ${b.status === "On Time" ? "badge-success" : "badge-warning"}">${esc(b.status)}</span>
              </div>
              <div class="stop-list">
                ${b.stops.map((st) => `<span class="stop-pill">${esc(st)}</span>`).join("")}
              </div>
              <div style="margin:12px 0">
                <div style="display:flex;justify-content:space-between;font-size:.82rem;margin-bottom:4px">
                  <span>Seat Occupancy</span>
                  <span>${b.occupiedSeats} / ${b.capacity} seats</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${fillPct}%"></div></div>
              </div>
              <button class="btn ${isMine ? "btn-danger" : "btn-primary"} btn-sm assign-bus-btn" data-route-id="${isMine ? "" : b.id}">
                ${isMine ? "Cancel Bus Pass" : "Select This Route"}
              </button>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

/* ================= FACULTY VIEWS ================= */
function renderFacultyOverview() {
  const f = state.user;
  const students = state.data.students;
  const lowAtt = students.filter((s) => s.attendancePct < 75);
  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Total Students</div><div class="kpi-value">${students.length}</div><div class="kpi-sub">Active across departments</div></div>
      <div class="kpi-card"><div class="kpi-label">Subjects Handled</div><div class="kpi-value">${f.subjects.length}</div><div class="kpi-sub">${esc(f.subjects.join(", "))}</div></div>
      <div class="kpi-card"><div class="kpi-label">Attendance Alerts</div><div class="kpi-value" style="color:var(--danger)">${lowAtt.length}</div><div class="kpi-sub">Students below 75%</div></div>
      <div class="kpi-card"><div class="kpi-label">Published Quizzes</div><div class="kpi-value">${state.data.quizzes.length}</div><div class="kpi-sub">Auto-graded assessments</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3>Students Requiring Attendance Attention (&lt;75%)</h3>
          <button class="btn btn-primary btn-sm" data-nav="attendance-taking">Take Attendance</button>
        </div>
        ${
          lowAtt.length
            ? lowAtt
                .map(
                  (s) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border)">
                  <div><strong>${esc(s.name)}</strong> <span class="muted">(${esc(s.rollNo)} • ${esc(s.department)})</span></div>
                  <span class="badge badge-danger">${s.attendancePct}%</span>
                </div>
              `
                )
                .join("")
            : `<p class="muted">All students currently meet the 75% attendance requirement.</p>`
        }
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Quick Faculty Actions</h3>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px">
          <button class="btn btn-primary" data-nav="attendance-taking">✅ Mark Today's Attendance</button>
          <button class="btn btn-secondary" data-nav="students">🎓 Add New Student</button>
          <button class="btn btn-secondary" data-nav="quizzes">📝 Create Quiz</button>
          <button class="btn btn-secondary" data-nav="events">🎉 Post Event</button>
          <button class="btn btn-secondary" data-nav="notices">📢 Publish Notice</button>
        </div>
      </div>
    </div>
  `;
}

function renderFacultyDetails() {
  const f = state.user;
  return `
    <div class="card">
      <div class="card-header">
        <h3>Faculty Profile & Academic Credentials</h3>
        <span class="badge badge-primary">${esc(f.employeeId)}</span>
      </div>
      <div class="kv-grid">
        <div class="kv-item"><span>Full Name</span><strong>${esc(f.name)}</strong></div>
        <div class="kv-item"><span>Designation</span><strong>${esc(f.designation)}</strong></div>
        <div class="kv-item"><span>Department</span><strong>${esc(f.department)}</strong></div>
        <div class="kv-item"><span>Qualification</span><strong>${esc(f.qualification)}</strong></div>
        <div class="kv-item"><span>Email</span><strong>${esc(f.email)}</strong></div>
        <div class="kv-item"><span>Phone</span><strong>${esc(f.phone)}</strong></div>
        <div class="kv-item"><span>Office Room</span><strong>${esc(f.officeRoom)}</strong></div>
        <div class="kv-item"><span>Office Hours</span><strong>${esc(f.officeHours)}</strong></div>
        <div class="kv-item" style="grid-column:1/-1"><span>Subjects Taught</span><strong>${esc(f.subjects.join(", "))}</strong></div>
      </div>
    </div>
  `;
}

function renderFacultyAttendanceTaking() {
  const students = state.data.students;
  const subjects = ["Java OOP", "Data Structures", "DBMS", "Operating Systems"];
  const today = new Date().toISOString().slice(0, 10);

  return `
    <div class="card">
      <div class="card-header">
        <h3>Live Class Attendance Sheet</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-secondary btn-sm" id="mark-all-present">Mark All Present</button>
          <button type="button" class="btn btn-secondary btn-sm" id="mark-all-absent">Mark All Absent</button>
        </div>
      </div>
      <form id="faculty-attendance-form">
        <div class="toolbar">
          <select class="form-control" name="subject" id="att-subject-select" style="max-width:240px">
            ${subjects.map((sb) => `<option ${state.attendanceSubject === sb ? "selected" : ""}>${esc(sb)}</option>`).join("")}
          </select>
          <input class="form-control" type="date" name="date" value="${today}" style="max-width:190px" />
          <button type="submit" class="btn btn-primary">Submit Attendance (${students.length} Students)</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Roll No</th><th>Student Name</th><th>Dept</th><th>Current ${esc(state.attendanceSubject)}</th><th>Status</th></tr></thead>
            <tbody>
              ${students
                .map((s) => {
                  const isPresent = state.attendanceDraft[s.id] !== false;
                  const subjStat = s.attendance.subjects[state.attendanceSubject];
                  const subjStr = subjStat ? `${subjStat.attended}/${subjStat.total}` : "0/0";
                  return `
                    <tr>
                      <td><strong>${esc(s.rollNo)}</strong></td>
                      <td>${esc(s.name)}</td>
                      <td>${esc(s.department)}</td>
                      <td>${subjStr} (${s.attendancePct}%)</td>
                      <td>
                        <div class="att-toggle">
                          <button type="button" class="present ${isPresent ? "active" : ""}" data-att-id="${s.id}" data-val="true">Present</button>
                          <button type="button" class="absent ${!isPresent ? "active" : ""}" data-att-id="${s.id}" data-val="false">Absent</button>
                        </div>
                      </td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      </form>
    </div>
  `;
}

function renderFacultyStudents() {
  const q = state.studentSearch.toLowerCase();
  const filtered = state.data.students.filter(
    (s) => s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q) || s.department.toLowerCase().includes(q)
  );
  return `
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3>Add New Student</h3></div>
        <form id="add-student-form">
          <div class="form-grid">
            <div class="form-group"><label>Full Name</label><input class="form-control" name="name" required /></div>
            <div class="form-group"><label>Roll No</label><input class="form-control" name="rollNo" placeholder="24CS099" required /></div>
            <div class="form-group"><label>Email</label><input class="form-control" type="email" name="email" required /></div>
            <div class="form-group"><label>Password</label><input class="form-control" name="password" value="pass123" required /></div>
            <div class="form-group"><label>Department</label>
              <select class="form-control" name="department"><option>CSE</option><option>AIML</option><option>ECE</option><option>IT</option><option>MECH</option></select>
            </div>
            <div class="form-group"><label>Semester</label><input class="form-control" type="number" min="1" max="8" name="semester" value="2" /></div>
            <div class="form-group"><label>Phone</label><input class="form-control" name="phone" value="9876500999" /></div>
            <div class="form-group"><label>Bus Route</label>
              <select class="form-control" name="busRouteId">
                <option value="">None</option>
                ${state.data.busRoutes.map((b) => `<option value="${b.id}">${esc(b.routeNumber)} — ${esc(b.routeName)}</option>`).join("")}
              </select>
            </div>
          </div>
          <div style="margin-top:14px"><button type="submit" class="btn btn-primary">Add Student Account</button></div>
        </form>
      </div>

      <div class="card">
        <div class="card-header"><h3>Endorse Student Technical Competency</h3></div>
        <form id="faculty-endorse-form">
          <div class="form-group">
            <label>Select Student</label>
            <select class="form-control" name="studentId">
              ${state.data.students.map((s) => `<option value="${s.id}">${esc(s.rollNo)} — ${esc(s.name)} (Tech: ${s.techScore})</option>`).join("")}
            </select>
          </div>
          <div class="form-grid">
            <div class="form-group"><label>Skill</label><input class="form-control" name="skillName" value="Java OOP" /></div>
            <div class="form-group"><label>Updated Score</label><input class="form-control" type="number" min="0" max="100" name="skillScore" value="90" /></div>
          </div>
          <div class="form-group" style="margin-top:12px">
            <label>Faculty Endorsement Note</label>
            <input class="form-control" name="endorsement" value="Strong Java OOP & problem-solving performance" />
          </div>
          <button type="submit" class="btn btn-success">Update & Endorse</button>
        </form>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>Student Roster (${filtered.length} Students)</h3>
        <input class="form-control" id="student-search-input" placeholder="Search by name, roll no, dept..." value="${esc(state.studentSearch)}" style="max-width:260px" />
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Roll No</th><th>Name</th><th>Dept / Sem</th><th>Email</th><th>Attendance</th><th>Tech Score</th><th>Fee Status</th></tr></thead>
          <tbody>
            ${filtered
              .map(
                (s) => `
              <tr>
                <td><strong>${esc(s.rollNo)}</strong></td>
                <td>${esc(s.name)}</td>
                <td>${esc(s.department)} • Sem ${s.semester}</td>
                <td>${esc(s.email)}</td>
                <td><span class="badge ${s.attendancePct >= 75 ? "badge-success" : "badge-danger"}">${s.attendancePct}%</span></td>
                <td><span class="badge badge-primary">${s.techScore}/100</span></td>
                <td><span class="badge ${s.feeSummary.status === "Paid" ? "badge-success" : "badge-warning"}">${esc(s.feeSummary.status)}</span></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderFacultyQuizzes() {
  return `
    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3>Create New Quiz Question</h3></div>
        <form id="create-quiz-form">
          <div class="form-grid">
            <div class="form-group"><label>Quiz Title</label><input class="form-control" name="title" placeholder="e.g. Java Collections Quiz" required /></div>
            <div class="form-group"><label>Subject</label><input class="form-control" name="subject" value="Java OOP" required /></div>
            <div class="form-group full"><label>Question Prompt</label><input class="form-control" name="prompt" placeholder="Enter MCQ question..." required /></div>
            <div class="form-group"><label>Option A</label><input class="form-control" name="opt0" required /></div>
            <div class="form-group"><label>Option B</label><input class="form-control" name="opt1" required /></div>
            <div class="form-group"><label>Option C</label><input class="form-control" name="opt2" required /></div>
            <div class="form-group"><label>Option D</label><input class="form-control" name="opt3" required /></div>
            <div class="form-group full"><label>Correct Option</label>
              <select class="form-control" name="correctIndex">
                <option value="0">Option A</option><option value="1">Option B</option><option value="2">Option C</option><option value="3">Option D</option>
              </select>
            </div>
          </div>
          <div style="margin-top:14px"><button type="submit" class="btn btn-primary">Publish Quiz</button></div>
        </form>
      </div>

      <div class="card">
        <div class="card-header"><h3>Student Quiz Submissions</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Quiz</th><th>Student</th><th>Score</th><th>Date</th></tr></thead>
            <tbody>
              ${state.data.quizzes
                .flatMap((qz) =>
                  qz.attempts.map(
                    (a) => `
                    <tr>
                      <td>${esc(qz.title)}</td>
                      <td>${esc(a.studentName)}</td>
                      <td><span class="badge badge-success">${a.score}/${a.total}</span></td>
                      <td>${esc(a.submittedAt)}</td>
                    </tr>
                  `
                  )
                )
                .join("") || `<tr><td colspan="4" class="muted">No quiz submissions yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderFacultyTimetable() {
  const rows = state.user.timetable || [];
  return `
    <div class="card">
      <div class="card-header"><h3>Weekly Teaching Schedule</h3><span class="badge badge-primary">${esc(state.user.officeRoom)}</span></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Day</th><th>Time Slot</th><th>Subject</th><th>Room / Lab</th></tr></thead>
          <tbody>
            ${rows.length
              ? rows.map((r) => `<tr><td><strong>${esc(r.day)}</strong></td><td>${esc(r.time)}</td><td>${esc(r.subject)}</td><td>${esc(r.room)}</td></tr>`).join("")
              : `<tr><td colspan="4" class="muted">Schedule flexible / office hours: ${esc(state.user.officeHours)}</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

/* ================= ADMIN VIEWS ================= */
function renderAdminOverview() {
  const students = state.data.students;
  const faculty = state.data.faculty;
  const totalCollected = students.reduce((a, s) => a + s.feeSummary.paidAmount, 0);
  const totalPending = students.reduce((a, s) => a + s.feeSummary.pendingAmount, 0);
  const avgAtt = (students.reduce((a, s) => a + s.attendancePct, 0) / Math.max(1, students.length)).toFixed(1);

  const deptCounts = {};
  students.forEach((s) => {
    deptCounts[s.department] = (deptCounts[s.department] || 0) + 1;
  });

  return `
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-label">Total Students</div><div class="kpi-value">${students.length}</div><div class="kpi-sub">Minimum 10+ requirement met</div></div>
      <div class="kpi-card"><div class="kpi-label">Total Faculty</div><div class="kpi-value">${faculty.length}</div><div class="kpi-sub">Minimum 4+ requirement met</div></div>
      <div class="kpi-card"><div class="kpi-label">Fee Collected</div><div class="kpi-value" style="color:var(--success)">₹${(totalCollected / 100000).toFixed(2)}L</div><div class="kpi-sub">Pending: ₹${totalPending.toLocaleString()}</div></div>
      <div class="kpi-card"><div class="kpi-label">Campus Avg Attendance</div><div class="kpi-value" style="color:var(--primary)">${avgAtt}%</div><div class="kpi-sub">${state.data.busRoutes.length} active bus routes</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header"><h3>Department Enrollment Breakdown</h3></div>
        ${Object.entries(deptCounts)
          .map(([dept, count]) => {
            const pct = Math.round((count / students.length) * 100);
            return `
              <div style="margin-bottom:14px">
                <div style="display:flex;justify-content:space-between;font-size:.88rem;margin-bottom:4px">
                  <strong>${esc(dept)}</strong><span>${count} student(s) (${pct}%)</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              </div>
            `;
          })
          .join("")}
      </div>

      <div class="card">
        <div class="card-header"><h3>Campus Operations Summary</h3></div>
        <div class="kv-grid">
          <div class="kv-item"><span>Active Events</span><strong>${state.data.events.length} Scheduled</strong></div>
          <div class="kv-item"><span>Published Notices</span><strong>${state.data.notices.length} Active</strong></div>
          <div class="kv-item"><span>Bus Fleet Seats</span><strong>${state.data.busRoutes.reduce((a, b) => a + b.occupiedSeats, 0)} / ${state.data.busRoutes.reduce((a, b) => a + b.capacity, 0)}</strong></div>
          <div class="kv-item"><span>Active Quizzes</span><strong>${state.data.quizzes.length} Courses</strong></div>
        </div>
        <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary btn-sm" data-nav="manage-students">Manage Students</button>
          <button class="btn btn-secondary btn-sm" data-nav="manage-faculty">Manage Faculty</button>
          <button class="btn btn-secondary btn-sm" data-nav="oop">Inspect Java OOP</button>
        </div>
      </div>
    </div>
  `;
}

function renderAdminDetails() {
  const a = state.user;
  return `
    <div class="card">
      <div class="card-header"><h3>Administrator Profile</h3><span class="badge badge-primary">${esc(a.adminId)}</span></div>
      <div class="kv-grid">
        <div class="kv-item"><span>Name</span><strong>${esc(a.name)}</strong></div>
        <div class="kv-item"><span>Official Title</span><strong>${esc(a.title)}</strong></div>
        <div class="kv-item"><span>Access Level</span><strong>${esc(a.accessLevel)}</strong></div>
        <div class="kv-item"><span>Campus Wing</span><strong>${esc(a.campusWing)}</strong></div>
        <div class="kv-item"><span>Email</span><strong>${esc(a.email)}</strong></div>
        <div class="kv-item"><span>Phone</span><strong>${esc(a.phone)}</strong></div>
      </div>
    </div>
  `;
}

function renderAdminManageStudents() {
  return `
    <div class="card">
      <div class="card-header"><h3>Enroll New Student (Admin)</h3></div>
      <form id="add-student-form">
        <div class="form-grid">
          <div class="form-group"><label>Full Name</label><input class="form-control" name="name" required /></div>
          <div class="form-group"><label>Roll No</label><input class="form-control" name="rollNo" placeholder="24CS099" required /></div>
          <div class="form-group"><label>Email</label><input class="form-control" type="email" name="email" required /></div>
          <div class="form-group"><label>Password</label><input class="form-control" name="password" value="pass123" required /></div>
          <div class="form-group"><label>Department</label>
            <select class="form-control" name="department"><option>CSE</option><option>AIML</option><option>ECE</option><option>IT</option><option>MECH</option></select>
          </div>
          <div class="form-group"><label>Semester</label><input class="form-control" type="number" min="1" max="8" name="semester" value="1" /></div>
          <div class="form-group"><label>Bus Route</label>
            <select class="form-control" name="busRouteId">
              <option value="">None</option>
              ${state.data.busRoutes.map((b) => `<option value="${b.id}">${esc(b.routeNumber)} — ${esc(b.routeName)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group"><label>Initial Fee Paid (₹)</label><input class="form-control" type="number" min="0" name="paidAmount" value="0" /></div>
        </div>
        <div style="margin-top:14px"><button type="submit" class="btn btn-primary">Create Student</button></div>
      </form>
    </div>

    <div class="card">
      <div class="card-header"><h3>All Enrolled Students (${state.data.students.length})</h3></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Roll No</th><th>Name</th><th>Email</th><th>Dept</th><th>Attendance</th><th>Fee Due</th><th>Action</th></tr></thead>
          <tbody>
            ${state.data.students
              .map(
                (s) => `
              <tr>
                <td><strong>${esc(s.rollNo)}</strong></td>
                <td>${esc(s.name)}</td>
                <td>${esc(s.email)}</td>
                <td>${esc(s.department)} (S${s.semester})</td>
                <td><span class="badge ${s.attendancePct >= 75 ? "badge-success" : "badge-danger"}">${s.attendancePct}%</span></td>
                <td>₹${s.feeSummary.pendingAmount.toLocaleString()}</td>
                <td><button class="btn btn-danger btn-sm del-student-btn" data-id="${s.id}">Remove</button></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminManageFaculty() {
  return `
    <div class="card">
      <div class="card-header"><h3>Onboard New Faculty Member</h3></div>
      <form id="add-faculty-form">
        <div class="form-grid">
          <div class="form-group"><label>Full Name</label><input class="form-control" name="name" placeholder="Dr. Neha Verma" required /></div>
          <div class="form-group"><label>Employee ID</label><input class="form-control" name="employeeId" placeholder="FAC106" required /></div>
          <div class="form-group"><label>Email</label><input class="form-control" type="email" name="email" required /></div>
          <div class="form-group"><label>Password</label><input class="form-control" name="password" value="pass123" required /></div>
          <div class="form-group"><label>Department</label>
            <select class="form-control" name="department"><option>CSE</option><option>AIML</option><option>ECE</option><option>IT</option><option>MECH</option></select>
          </div>
          <div class="form-group"><label>Designation</label><input class="form-control" name="designation" value="Assistant Professor" /></div>
          <div class="form-group full"><label>Subjects (comma-separated)</label><input class="form-control" name="subjects" value="Java OOP, Cloud Computing" /></div>
        </div>
        <div style="margin-top:14px"><button type="submit" class="btn btn-primary">Add Faculty Member</button></div>
      </form>
    </div>

    <div class="card">
      <div class="card-header"><h3>Faculty Directory (${state.data.faculty.length})</h3></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Emp ID</th><th>Name</th><th>Designation</th><th>Dept</th><th>Subjects</th><th>Action</th></tr></thead>
          <tbody>
            ${state.data.faculty
              .map(
                (f) => `
              <tr>
                <td><strong>${esc(f.employeeId)}</strong></td>
                <td>${esc(f.name)}<div class="muted">${esc(f.email)}</div></td>
                <td>${esc(f.designation)}</td>
                <td>${esc(f.department)}</td>
                <td>${esc(f.subjects.join(", "))}</td>
                <td><button class="btn btn-danger btn-sm del-faculty-btn" data-id="${f.id}">Remove</button></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminFees() {
  return `
    <div class="card">
      <div class="card-header"><h3>Campus-Wide Fee Ledger</h3></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Roll No</th><th>Student</th><th>Total Fee</th><th>Paid</th><th>Pending</th><th>Status</th><th>Quick Record</th></tr></thead>
          <tbody>
            ${state.data.students
              .map(
                (s) => `
              <tr>
                <td><strong>${esc(s.rollNo)}</strong></td>
                <td>${esc(s.name)}</td>
                <td>₹${s.feeSummary.totalFee.toLocaleString()}</td>
                <td>₹${s.feeSummary.paidAmount.toLocaleString()}</td>
                <td><strong>₹${s.feeSummary.pendingAmount.toLocaleString()}</strong></td>
                <td><span class="badge ${s.feeSummary.status === "Paid" ? "badge-success" : s.feeSummary.status === "Partial" ? "badge-warning" : "badge-danger"}">${esc(s.feeSummary.status)}</span></td>
                <td>
                  ${
                    s.feeSummary.pendingAmount > 0
                      ? `<button class="btn btn-success btn-sm admin-clear-fee-btn" data-id="${s.id}" data-amt="${s.feeSummary.pendingAmount}">Mark Paid</button>`
                      : `<span class="muted">Settled</span>`
                  }
                </td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAdminBus() {
  return `
    <div class="grid-2">
      ${state.data.busRoutes
        .map(
          (b) => `
        <div class="card" style="margin-bottom:0">
          <div class="card-header">
            <div>
              <h3>🚌 ${esc(b.routeNumber)} — ${esc(b.routeName)}</h3>
              <p class="muted">Driver: ${esc(b.driverName)} (${esc(b.driverPhone)})</p>
            </div>
            <span class="badge ${b.status === "On Time" ? "badge-success" : "badge-warning"}">${esc(b.status)}</span>
          </div>
          <div class="stop-list">${b.stops.map((st) => `<span class="stop-pill">${esc(st)}</span>`).join("")}</div>
          <div style="display:flex;gap:8px;align-items:center;margin-top:12px">
            <select class="form-control bus-status-select" data-id="${b.id}" style="max-width:180px">
              <option ${b.status === "On Time" ? "selected" : ""}>On Time</option>
              <option ${b.status === "Delayed 5m" ? "selected" : ""}>Delayed 5m</option>
              <option ${b.status === "Maintenance" ? "selected" : ""}>Maintenance</option>
            </select>
            <span class="muted">${b.occupiedSeats}/${b.capacity} seats occupied</span>
          </div>
        </div>
      `
        )
        .join("")}
    </div>
  `;
}

function renderAdminAttendance() {
  return `
    <div class="card">
      <div class="card-header"><h3>Student Attendance Oversight</h3></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Roll No</th><th>Name</th><th>Department</th><th>Overall %</th><th>Status</th></tr></thead>
          <tbody>
            ${state.data.students
              .map(
                (s) => `
              <tr>
                <td><strong>${esc(s.rollNo)}</strong></td>
                <td>${esc(s.name)}</td>
                <td>${esc(s.department)}</td>
                <td><strong>${s.attendancePct}%</strong></td>
                <td><span class="badge ${s.attendancePct >= 75 ? "badge-success" : "badge-danger"}">${s.attendancePct >= 75 ? "Compliant" : "Shortage Alert"}</span></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderOopArchitecture() {
  return `
    <div class="card">
      <div class="card-header">
        <h3>☕ Java OOP Architecture (java-src/com/campus/)</h3>
        <span class="badge badge-primary">Abstraction • Encapsulation • Inheritance • Polymorphism</span>
      </div>
      <p class="muted">The campus domain is modeled in pure Java 17 OOP under <code>java-src/com/campus/</code> with interfaces, an abstract base class, inheritance hierarchy, and service composition.</p>
      <div class="oop-tree">
        <div class="oop-node">
          <h4>Interfaces</h4>
          <code>Authenticatable</code>
          <code>• authenticate(email, password)</code>
          <code>• getRole(), getId()</code>
          <code style="margin-top:8px">Reportable</code>
          <code>• generateSummaryReport()</code>
        </div>
        <div class="oop-node">
          <h4>Abstract Base: User</h4>
          <code>private final String id</code>
          <code>private String name, email, password</code>
          <code>public abstract List&lt;String&gt; getDashboardModules()</code>
          <code>public abstract String getRoleLabel()</code>
        </div>
        <div class="oop-node">
          <h4>Polymorphic Subclasses</h4>
          <code>Student extends User</code>
          <code>• AttendanceRecord, FeeAccount, TechnicalCompetency</code>
          <code>Faculty extends User</code>
          <code>• markStudentAttendance(...)</code>
          <code>Admin extends User</code>
        </div>
      </div>
    </div>
  `;
}

/* ================= SHARED EVENTS, NOTICES, CHATBOT ================= */
function renderEventsPage(canCreate) {
  const categories = ["All", "Technical", "Workshop", "Cultural", "Placement"];
  const filtered = state.data.events.filter((e) => state.eventFilter === "All" || e.category === state.eventFilter);

  return `
    ${
      canCreate
        ? `<div class="card">
            <div class="card-header"><h3>Create Campus Event</h3></div>
            <form id="create-event-form">
              <div class="form-grid">
                <div class="form-group"><label>Event Title</label><input class="form-control" name="title" required /></div>
                <div class="form-group"><label>Category</label>
                  <select class="form-control" name="category"><option>Technical</option><option>Workshop</option><option>Cultural</option><option>Placement</option></select>
                </div>
                <div class="form-group"><label>Date</label><input class="form-control" type="date" name="date" required /></div>
                <div class="form-group"><label>Time</label><input class="form-control" name="time" value="10:00 AM" required /></div>
                <div class="form-group"><label>Venue</label><input class="form-control" name="venue" placeholder="Main Auditorium" required /></div>
                <div class="form-group"><label>Organizer</label><input class="form-control" name="organizer" value="${esc(state.user.name)}" /></div>
                <div class="form-group full"><label>Description</label><textarea class="form-control" name="description" rows="2"></textarea></div>
              </div>
              <div style="margin-top:12px"><button type="submit" class="btn btn-primary">Publish Event</button></div>
            </form>
          </div>`
        : ""
    }

    <div class="toolbar">
      ${categories.map((c) => `<button class="btn btn-sm ${state.eventFilter === c ? "btn-primary" : "btn-secondary"} event-filter-btn" data-cat="${c}">${c}</button>`).join("")}
    </div>

    <div class="grid-2">
      ${filtered
        .map((e) => {
          const joined = e.registeredIds.includes(state.user.id);
          return `
            <div class="card" style="margin-bottom:0">
              <div class="card-header">
                <span class="badge badge-primary">${esc(e.category)}</span>
                <span class="muted">${e.registeredIds.length} registered</span>
              </div>
              <h3 style="margin-bottom:6px">${esc(e.title)}</h3>
              <p class="muted" style="margin-bottom:10px">${esc(e.description)}</p>
              <p style="font-size:.86rem;margin-bottom:14px">📅 ${esc(e.date)} • ⏰ ${esc(e.time)} • 📍 ${esc(e.venue)} • 👤 ${esc(e.organizer)}</p>
              <button class="btn ${joined ? "btn-success" : "btn-primary"} btn-sm rsvp-btn" data-id="${e.id}">
                ${joined ? "✅ Registered (Click to Cancel)" : "RSVP / Register"}
              </button>
            </div>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderNoticesPage(canCreate) {
  const filters = ["All", "Academic", "Finance", "Transport", "General"];
  const filtered = state.data.notices.filter((n) => state.noticeFilter === "All" || n.category === state.noticeFilter);
  return `
    ${
      canCreate
        ? `<div class="card">
            <div class="card-header"><h3>Publish Official Notice</h3></div>
            <form id="create-notice-form">
              <div class="form-grid">
                <div class="form-group full"><label>Notice Title</label><input class="form-control" name="title" required /></div>
                <div class="form-group"><label>Category</label>
                  <select class="form-control" name="category"><option>Academic</option><option>Finance</option><option>Transport</option><option>General</option></select>
                </div>
                <div class="form-group"><label>Priority</label>
                  <select class="form-control" name="priority"><option>Info</option><option>Important</option><option>Urgent</option></select>
                </div>
                <div class="form-group"><label>Audience</label>
                  <select class="form-control" name="audience"><option>All</option><option>Students</option><option>Faculty</option></select>
                </div>
                <div class="form-group full"><label>Message Body</label><textarea class="form-control" name="body" rows="2" required></textarea></div>
              </div>
              <div style="margin-top:12px"><button type="submit" class="btn btn-primary">Post Notice</button></div>
            </form>
          </div>`
        : ""
    }

    <div class="toolbar">
      ${filters.map((f) => `<button class="btn btn-sm ${state.noticeFilter === f ? "btn-primary" : "btn-secondary"} notice-filter-btn" data-cat="${f}">${f}</button>`).join("")}
    </div>

    ${filtered
      .map(
        (n) => `
      <div class="card">
        <div class="card-header">
          <div>
            <h3>${esc(n.title)}</h3>
            <p class="muted">${esc(n.category)} • Audience: ${esc(n.audience)} • Posted by ${esc(n.postedBy)} on ${esc(n.date)}</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <span class="badge ${n.priority === "Urgent" ? "badge-danger" : n.priority === "Important" ? "badge-warning" : "badge-neutral"}">${esc(n.priority)}</span>
            ${state.user.role === "admin" ? `<button class="btn btn-danger btn-sm del-notice-btn" data-id="${n.id}">Delete</button>` : ""}
          </div>
        </div>
        <p>${esc(n.body)}</p>
      </div>
    `
      )
      .join("")}
  `;
}

function renderChatInterface(compact = false) {
  const prompts = [
    "What is my attendance?",
    "Check fee status",
    "Show my bus route",
    "Upcoming events & notices",
    "Explain Java OOP architecture"
  ];
  return `
    <div class="chat-box" style="${compact ? "height:390px" : ""}">
      <div class="chat-messages" id="${compact ? "floating-chat-msgs" : "main-chat-msgs"}">
        ${state.chatHistory
          .map((m) => `<div class="chat-bubble ${m.sender}">${esc(m.text)}</div>`)
          .join("")}
      </div>
      <div class="chat-chips">
        ${prompts.map((p) => `<button type="button" class="chip-btn chat-chip-btn" data-prompt="${esc(p)}">${esc(p)}</button>`).join("")}
      </div>
      <form class="chat-input-row chat-form">
        <input class="form-control chat-input" placeholder="Ask CampusGenie AI..." required />
        <button type="submit" class="btn btn-primary btn-sm">Send</button>
      </form>
    </div>
  `;
}

function renderChatbotPage() {
  return `
    <div class="card">
      <div class="card-header">
        <div>
          <h3>🤖 CampusGenie AI Assistant</h3>
          <p class="muted">Real-time assistant connected to your live student/faculty/admin campus data.</p>
        </div>
        <span class="badge badge-success">Online</span>
      </div>
      ${renderChatInterface(false)}
    </div>
  `;
}

function renderFloatingChat() {
  return `
    ${
      state.floatingChatOpen
        ? `<div class="floating-drawer">
            <div style="background:var(--sidebar-bg);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center">
              <strong>🤖 CampusGenie AI</strong>
              <button id="close-fab-chat" style="background:none;border:none;color:#fff;font-size:1.1rem">✕</button>
            </div>
            ${renderChatInterface(true)}
          </div>`
        : ""
    }
    <button class="fab-chat" id="toggle-fab-chat">🤖 AI Assistant</button>
  `;
}

/* ================= EVENT HANDLERS ================= */
function attachAuthHandlers() {
  document.querySelectorAll("[data-auth-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.authMode = btn.dataset.authMode;
      render();
    });
  });

  document.querySelectorAll("[data-auth-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.authRole = btn.dataset.authRole;
      render();
    });
  });

  document.querySelectorAll("[data-demo-email]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        const res = await api("/api/auth/login", "POST", {
          email: btn.dataset.demoEmail,
          password: btn.dataset.demoPass,
          role: btn.dataset.demoRole
        });
        state.user = res.user;
        state.data = res.state;
        state.activeTab = "overview";
        sessionStorage.setItem("campus_user", JSON.stringify(res.user));
        toast(`Signed in as ${res.user.name}`, "success");
        render();
      } catch (err) {
        toast(err.message, "error");
      }
    });
  });

  document.getElementById("auth-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = Object.fromEntries(fd.entries());
    payload.role = state.authRole;
    try {
      const endpoint = state.authMode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const res = await api(endpoint, "POST", payload);
      state.user = res.user;
      state.data = res.state;
      state.activeTab = "overview";
      sessionStorage.setItem("campus_user", JSON.stringify(res.user));
      toast(state.authMode === "signup" ? `Welcome, ${res.user.name}! Account created.` : `Signed in as ${res.user.name}`, "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });
}

function attachDashboardHandlers() {
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTab = btn.dataset.tab;
      state.sidebarOpen = false;
      render();
    });
  });

  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTab = btn.dataset.nav;
      render();
    });
  });

  document.getElementById("logout-btn")?.addEventListener("click", signOut);
  document.getElementById("mobile-menu-btn")?.addEventListener("click", () => {
    state.sidebarOpen = !state.sidebarOpen;
    render();
  });

  document.getElementById("quick-chat-btn")?.addEventListener("click", () => {
    state.floatingChatOpen = !state.floatingChatOpen;
    render();
  });

  document.getElementById("toggle-fab-chat")?.addEventListener("click", () => {
    state.floatingChatOpen = !state.floatingChatOpen;
    render();
  });

  document.getElementById("close-fab-chat")?.addEventListener("click", () => {
    state.floatingChatOpen = false;
    render();
  });

  // Student Profile Update
  document.getElementById("student-profile-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    payload.id = state.user.id;
    try {
      const res = await api("/api/students/update", "POST", payload);
      state.data = res.state;
      refreshCurrentUserFromState();
      toast("Profile updated!", "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  // Quiz Start / Answer / Submit
  document.querySelectorAll(".start-quiz-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const qz = state.data.quizzes.find((q) => q.id === btn.dataset.quizId);
      state.activeQuiz = qz;
      state.quizAnswers = new Array(qz.questions.length).fill(-1);
      state.quizResult = null;
      render();
    });
  });

  document.getElementById("cancel-quiz-btn")?.addEventListener("click", () => {
    state.activeQuiz = null;
    render();
  });

  document.querySelectorAll(".quiz-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.quizAnswers[Number(btn.dataset.q)] = Number(btn.dataset.opt);
      render();
    });
  });

  document.getElementById("quiz-submit-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const res = await api("/api/quizzes/submit", "POST", {
        quizId: state.activeQuiz.id,
        studentId: state.user.id,
        answers: state.quizAnswers
      });
      state.data = res.state;
      state.quizResult = { ...res.attempt, quizTitle: state.activeQuiz.title };
      state.activeQuiz = null;
      toast(`Quiz graded: ${res.attempt.score}/${res.attempt.total}`, "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  // Competency Update (Student or Faculty)
  document.getElementById("competency-update-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    payload.studentId = state.user.id;
    try {
      const res = await api("/api/competency/update", "POST", payload);
      state.data = res.state;
      refreshCurrentUserFromState();
      toast("Technical competency updated!", "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  document.getElementById("faculty-endorse-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = await api("/api/competency/update", "POST", payload);
      state.data = res.state;
      toast("Student competency endorsed!", "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  // Fee Payment (Student & Admin)
  document.getElementById("fee-pay-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    payload.studentId = state.user.id;
    try {
      const res = await api("/api/fees/pay", "POST", payload);
      state.data = res.state;
      refreshCurrentUserFromState();
      toast(`Payment successful! Receipt ${res.receipt.receiptId}`, "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  document.querySelectorAll(".admin-clear-fee-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        const res = await api("/api/fees/pay", "POST", {
          studentId: btn.dataset.id,
          amount: Number(btn.dataset.amt),
          method: "Admin Counter",
          note: "Marked Paid by Admin"
        });
        state.data = res.state;
        toast("Fee marked as Paid!", "success");
        render();
      } catch (err) {
        toast(err.message, "error");
      }
    });
  });

  // Bus Assign & Admin Status
  document.querySelectorAll(".assign-bus-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        const res = await api("/api/bus/assign", "POST", {
          studentId: state.user.id,
          busRouteId: btn.dataset.routeId
        });
        state.data = res.state;
        refreshCurrentUserFromState();
        toast(btn.dataset.routeId ? "Bus route assigned!" : "Bus pass cancelled.", "success");
        render();
      } catch (err) {
        toast(err.message, "error");
      }
    });
  });

  document.querySelectorAll(".bus-status-select").forEach((sel) => {
    sel.addEventListener("change", async () => {
      try {
        state.data = await api("/api/bus/route", "POST", { id: sel.dataset.id, status: sel.value });
        toast("Bus route status updated.", "success");
        render();
      } catch (err) {
        toast(err.message, "error");
      }
    });
  });

  // Faculty Attendance Taking
  document.getElementById("att-subject-select")?.addEventListener("change", (e) => {
    state.attendanceSubject = e.target.value;
    render();
  });

  document.querySelectorAll("[data-att-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.attendanceDraft[btn.dataset.attId] = btn.dataset.val === "true";
      render();
    });
  });

  document.getElementById("mark-all-present")?.addEventListener("click", () => {
    state.data.students.forEach((s) => (state.attendanceDraft[s.id] = true));
    render();
  });

  document.getElementById("mark-all-absent")?.addEventListener("click", () => {
    state.data.students.forEach((s) => (state.attendanceDraft[s.id] = false));
    render();
  });

  document.getElementById("faculty-attendance-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const records = state.data.students.map((s) => ({
      studentId: s.id,
      present: state.attendanceDraft[s.id] !== false
    }));
    try {
      state.data = await api("/api/attendance/mark", "POST", {
        subject: fd.get("subject"),
        date: fd.get("date"),
        records
      });
      toast(`Attendance recorded for ${records.length} students!`, "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  // Add/Delete Student & Faculty
  document.getElementById("add-student-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = await api("/api/students", "POST", payload);
      state.data = res.state;
      toast(`Student ${res.student.name} added!`, "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  document.querySelectorAll(".del-student-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        state.data = await api(`/api/students/${encodeURIComponent(btn.dataset.id)}`, "DELETE");
        toast("Student removed.", "success");
        render();
      } catch (err) {
        toast(err.message, "error");
      }
    });
  });

  document.getElementById("add-faculty-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    try {
      const res = await api("/api/faculty", "POST", payload);
      state.data = res.state;
      toast(`Faculty ${res.faculty.name} added!`, "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  document.querySelectorAll(".del-faculty-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        state.data = await api(`/api/faculty/${encodeURIComponent(btn.dataset.id)}`, "DELETE");
        toast("Faculty removed.", "success");
        render();
      } catch (err) {
        toast(err.message, "error");
      }
    });
  });

  document.getElementById("student-search-input")?.addEventListener("input", (e) => {
    state.studentSearch = e.target.value;
    render();
    const inp = document.getElementById("student-search-input");
    if (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    }
  });

  // Create Quiz
  document.getElementById("create-quiz-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      state.data = await api("/api/quizzes", "POST", {
        title: fd.get("title"),
        subject: fd.get("subject"),
        createdBy: state.user.name,
        durationMinutes: 10,
        questions: [
          {
            prompt: fd.get("prompt"),
            options: [fd.get("opt0"), fd.get("opt1"), fd.get("opt2"), fd.get("opt3")],
            correctIndex: Number(fd.get("correctIndex"))
          }
        ]
      });
      toast("Quiz published!", "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  // Events & Notices
  document.querySelectorAll(".event-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.eventFilter = btn.dataset.cat;
      render();
    });
  });

  document.querySelectorAll(".rsvp-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        state.data = await api("/api/events/rsvp", "POST", { eventId: btn.dataset.id, userId: state.user.id });
        toast("Event registration updated!", "success");
        render();
      } catch (err) {
        toast(err.message, "error");
      }
    });
  });

  document.getElementById("create-event-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    try {
      state.data = await api("/api/events", "POST", payload);
      toast("Event published!", "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  document.querySelectorAll(".notice-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.noticeFilter = btn.dataset.cat;
      render();
    });
  });

  document.getElementById("create-notice-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target).entries());
    payload.postedBy = state.user.name;
    try {
      state.data = await api("/api/notices", "POST", payload);
      toast("Notice posted!", "success");
      render();
    } catch (err) {
      toast(err.message, "error");
    }
  });

  document.querySelectorAll(".del-notice-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        state.data = await api(`/api/notices/${encodeURIComponent(btn.dataset.id)}`, "DELETE");
        toast("Notice deleted.", "success");
        render();
      } catch (err) {
        toast(err.message, "error");
      }
    });
  });

  // Chatbot
  const sendChat = async (prompt) => {
    const clean = prompt.trim();
    if (!clean) return;
    state.chatHistory.push({ sender: "user", text: clean });
    render();
    try {
      const res = await api("/api/chatbot", "POST", { userId: state.user.id, prompt: clean });
      state.chatHistory.push({ sender: "bot", text: res.reply });
    } catch (err) {
      state.chatHistory.push({ sender: "bot", text: "Sorry, I hit an error: " + err.message });
    }
    render();
    ["main-chat-msgs", "floating-chat-msgs"].forEach((id) => {
      const box = document.getElementById(id);
      if (box) box.scrollTop = box.scrollHeight;
    });
  };

  document.querySelectorAll(".chat-chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => sendChat(btn.dataset.prompt));
  });

  document.querySelectorAll(".chat-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = form.querySelector(".chat-input");
      sendChat(inp.value);
    });
  });
}

init();
