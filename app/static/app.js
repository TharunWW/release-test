/* Leaf Leave frontend: login, role-based home, Team approvals (managers), apply for leave, my leave history, cancel a pending request, leave balance, sign out. */
(function () {
  var TOKEN_KEY = "leave_token";
  var USER_KEY = "leave_user";

  var LEAF_ICON =
    '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M6 26C6 13 14 6 27 5c0 13-7 21-19 21" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M6 26 17 15" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  var HOME_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>';
  var CAL_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function root() { return document.getElementById("app"); }
  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY) || window.localStorage.getItem("token");
  }
  function getUser() {
    var raw = sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }
  function clearSession() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  /* ---------- Apply-for-leave pure helpers (US-02) ---------- */
  function countWorkingDays(start, end) {
    var s = new Date(start + "T00:00:00Z");
    var e = new Date(end + "T00:00:00Z");
    if (isNaN(s) || isNaN(e) || e < s) return 0;
    var n = 0;
    for (var d = new Date(s); d <= e; d.setUTCDate(d.getUTCDate() + 1)) {
      var wd = d.getUTCDay();
      if (wd !== 0 && wd !== 6) n++;
    }
    return n;
  }

  function validateForm(v) {
    var errors = {};
    if (!v.start_date) errors.start_date = "Start date is required";
    if (!v.end_date) errors.end_date = "End date is required";
    if (!v.reason || !v.reason.trim()) errors.reason = "Reason is required";
    if (v.start_date && v.end_date && v.end_date < v.start_date) {
      errors.end_date = "End date must be on or after the start date";
    }
    return errors;
  }

  function toastMessage(request) {
    return "Request submitted: " + request.days + " working day" + (request.days === 1 ? "" : "s") + " · " + request.status;
  }

  /* Fetch wrapper: adds the bearer token and sends the user to login on 401. */
  function api(path, options) {
    options = options || {};
    var headers = Object.assign({ "Content-Type": "application/json" }, options.headers || {});
    if (getToken()) headers.Authorization = "Bearer " + getToken();
    return fetch(path, Object.assign({}, options, { headers: headers })).then(function (res) {
      if (res.status === 401 && path !== "/api/auth/login") {
        clearSession();
        renderLogin("Your session has expired. Please sign in again.");
        throw new Error("unauthorized");
      }
      return res;
    });
  }

  /* ---------- Team approvals (managers) ---------- */

  /* JSON fetch used by the approvals page: throws Error with .status on failure. */
  async function apiJson(path, options) {
    options = options || {};
    var res = await fetch(path, Object.assign({}, options, {
      headers: Object.assign({
        "Content-Type": "application/json",
        Authorization: "Bearer " + getToken(),
      }, options.headers || {}),
    }));
    var data = null;
    try { data = await res.json(); } catch (e) { /* no body */ }
    if (!res.ok) {
      var err = new Error((data && data.detail) || "Something went wrong");
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function showToast(message, type) {
    var host = document.getElementById("toast-host");
    if (!host) {
      host = document.createElement("div");
      host.id = "toast-host";
      host.className = "toast-host";
      host.setAttribute("aria-live", "polite");
      document.body.appendChild(host);
    }
    var el = document.createElement("div");
    el.className = "toast" + (type === "error" ? " toast-error" : "");
    el.textContent = message;
    host.appendChild(el);
    setTimeout(function () { el.remove(); }, 4000);
  }

  function formatRange(r) {
    var same = r.start_date === r.end_date;
    var days = r.days + (r.days === 1 ? " working day" : " working days");
    return (same ? r.start_date : r.start_date + " to " + r.end_date) + " \u00b7 " + days;
  }

  function renderEmptyState() {
    return (
      '<div class="card empty" data-testid="empty-state">' +
      '<div class="empty-icon" aria-hidden="true">&#10003;</div>' +
      "<h3>You're all caught up</h3>" +
      "<p>No leave requests are waiting for your decision. New requests from your team will show up here.</p>" +
      "</div>"
    );
  }

  function renderApprovalCard(item) {
    return (
      '<article class="card" data-request-id="' + item.id + '">' +
      '<div class="request-head"><div>' +
      "<h3>" + esc(item.employee_name) + "</h3>" +
      '<div class="meta">' + esc(formatRange(item)) + "</div></div>" +
      '<span class="chip chip-pending">&#9719; Pending</span></div>' +
      '<p class="reason">' + esc(item.reason) + "</p>" +
      '<div class="field"><label for="comment-' + item.id + '">Comment (optional)</label>' +
      '<textarea id="comment-' + item.id + '" maxlength="500" placeholder="Add a note for the employee"></textarea>' +
      '<div class="help">The employee sees this with your decision.</div></div>' +
      '<div class="actions">' +
      '<button class="btn btn-primary" data-action="approved">Approve</button>' +
      '<button class="btn btn-danger-outline" data-action="rejected">Reject</button>' +
      "</div></article>"
    );
  }

  function decideRequest(id, decision, comment) {
    return apiJson("/api/approvals/" + id + "/decision", {
      method: "POST",
      body: JSON.stringify({ decision: decision, comment: comment || null }),
    });
  }

  function renderApprovalsList(container, items) {
    if (!items.length) {
      container.innerHTML = renderEmptyState();
      return;
    }
    container.innerHTML = items.map(renderApprovalCard).join("");
    container.querySelectorAll("button[data-action]").forEach(function (btn) {
      btn.addEventListener("click", async function () {
        var card = btn.closest("[data-request-id]");
        var id = Number(card.dataset.requestId);
        var comment = card.querySelector("textarea").value.trim();
        card.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
        try {
          await decideRequest(id, btn.dataset.action, comment);
          showToast(btn.dataset.action === "approved" ? "Request approved" : "Request rejected");
          items = items.filter(function (i) { return i.id !== id; });
          renderApprovalsList(container, items);
        } catch (err) {
          card.querySelectorAll("button").forEach(function (b) { b.disabled = false; });
          showToast(err.message, "error");
        }
      });
    });
  }

  async function loadApprovalsPage(container) {
    container.innerHTML =
      '<div class="page-header"><h2>Pending requests</h2>' +
      "<p>Decide your team's leave requests. Approving counts the days against the employee's balance.</p></div>" +
      '<div id="approvals-list"><div class="skeleton"></div><div class="skeleton"></div></div>';
    var list = container.querySelector("#approvals-list");
    try {
      var items = await apiJson("/api/approvals/pending");
      renderApprovalsList(list, items);
    } catch (err) {
      list.innerHTML = '<div class="alert" role="alert">' + esc(err.message) +
        (err.status === 401 ? " Please sign in again." : " Try refreshing the page.") + "</div>";
    }
  }

  function showApprovals() {
    var content = document.querySelector(".content");
    if (!content) return;
    content.innerHTML = '<div id="approvals-page"></div>';
    document.querySelectorAll(".nav a").forEach(function (a) {
      if (a.getAttribute("data-nav") === "approvals") a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    return loadApprovalsPage(content.querySelector("#approvals-page"));
  }

  /* ---------- My leave history (US-05) ---------- */

  var HISTORY_FILTERS = [
    { key: "", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "rejected", label: "Rejected" },
    { key: "cancelled", label: "Cancelled" },
  ];
  var STATUS_META = {
    pending: { icon: "\u25F7", label: "Pending" },
    approved: { icon: "\u2713", label: "Approved" },
    rejected: { icon: "\u2715", label: "Rejected" },
    cancelled: { icon: "\u2298", label: "Cancelled" },
  };

  function statusChip(status) {
    var m = STATUS_META[status] || { icon: "", label: status };
    return '<span class="chip chip-' + esc(status) + '"><span aria-hidden="true">' + m.icon + "</span> " + esc(m.label) + "</span>";
  }

  function renderHistoryEmpty(filter) {
    if (filter) {
      return '<div class="card empty" data-testid="history-empty">' + CAL_ICON +
        "<h3>No " + esc(filter) + " requests</h3>" +
        '<p class="muted">Try another filter to see the rest of your requests.</p></div>';
    }
    return '<div class="card empty" data-testid="history-empty">' + CAL_ICON +
      "<h3>No leave requests yet</h3>" +
      '<p class="muted">When you apply for time off, your requests and their outcomes will be listed here.</p>' +
      '<button class="btn btn-primary" type="button" data-action="apply">Apply for leave</button></div>';
  }

  function renderHistoryTable(items) {
    var rows = items.map(function (r) {
      return '<tr data-request-id="' + r.id + '">' +
        "<td>" + esc(r.start_date === r.end_date ? r.start_date : r.start_date + " to " + r.end_date) + "</td>" +
        "<td>" + esc(r.days) + "</td>" +
        "<td>" + esc(r.reason) + "</td>" +
        "<td>" + statusChip(r.status) + "</td>" +
        '<td class="history-comment">' + (r.manager_comment ? esc(r.manager_comment) : '<span class="muted">\u2014</span>') + "</td></tr>";
    }).join("");
    return '<div class="card table-card"><table class="history-table">' +
      "<thead><tr><th>Dates</th><th>Working days</th><th>Reason</th><th>Status</th><th>Manager comment</th></tr></thead>" +
      "<tbody>" + rows + "</tbody></table></div>";
  }

  function renderHistoryList(container, items, filter) {
    if (!items.length) {
      container.innerHTML = renderHistoryEmpty(filter);
      var apply = container.querySelector('[data-action="apply"]');
      if (apply) apply.addEventListener("click", function () { showLeave(); });
      return;
    }
    container.innerHTML = renderHistoryTable(items);
  }

  async function loadHistory(page, filter) {
    var list = page.querySelector("#history-list");
    list.innerHTML = '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
    page.querySelectorAll("[data-filter]").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-filter") === filter ? "true" : "false");
    });
    try {
      var items = await apiJson("/api/leave" + (filter ? "?status=" + encodeURIComponent(filter) : ""));
      renderHistoryList(list, items, filter);
    } catch (err) {
      list.innerHTML = '<div class="alert" role="alert">' + esc(err.message) +
        (err.status === 401 ? " Please sign in again." : " Try refreshing the page.") + "</div>";
    }
  }

  function loadHistoryPage(container) {
    container.innerHTML =
      '<div class="page-header"><h1>My leave</h1>' +
      '<p class="muted">Every request you have made, newest first, with the decision and any manager comment.</p></div>' +
      '<div class="filter-chips" role="group" aria-label="Filter by status">' +
      HISTORY_FILTERS.map(function (f) {
        return '<button type="button" class="filter-chip" data-filter="' + f.key + '" aria-pressed="false">' + f.label + "</button>";
      }).join("") + "</div>" +
      '<div id="history-list"></div>';
    container.querySelectorAll("[data-filter]").forEach(function (b) {
      b.addEventListener("click", function () { loadHistory(container, b.getAttribute("data-filter")); });
    });
    return loadHistory(container, "");
  }

  function showHistory() {
    var content = document.querySelector(".content");
    if (!content) return;
    content.innerHTML = '<div id="history-page"></div>';
    document.querySelectorAll(".nav a").forEach(function (a) {
      if (a.getAttribute("data-nav") === "leave-list") a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    return loadHistoryPage(content.querySelector("#history-page"));
  }

  /* ---------- Cancel a pending request (US-06) ---------- */

  /* Cancel button markup: offered only for a pending request. */
  function renderCancelButton(request) {
    if (!request || request.status !== "pending") return "";
    return '<button type="button" class="btn btn-danger-outline" data-cancel-id="' + esc(request.id) +
      '" aria-label="Cancel request for ' + esc(request.start_date) + '">Cancel request</button>';
  }

  function cancelRequest(id) {
    return apiJson("/api/leave/" + id + "/cancel", { method: "POST" });
  }

  /* Confirmation dialog; resolves true when the user confirms, false otherwise. */
  function confirmCancel() {
    return new Promise(function (resolve) {
      var overlay = document.createElement("div");
      overlay.className = "dialog-overlay";
      overlay.innerHTML =
        '<div class="dialog" role="dialog" aria-modal="true" aria-labelledby="cancel-dialog-title">' +
        '<h3 id="cancel-dialog-title">Cancel this request?</h3>' +
        "<p>Your manager will no longer see it and the days go back to your balance.</p>" +
        '<div class="actions">' +
        '<button type="button" class="btn btn-secondary" data-dialog="keep">Keep request</button>' +
        '<button type="button" class="btn btn-danger" data-dialog="confirm">Yes, cancel it</button>' +
        "</div></div>";
      function close(result) { overlay.remove(); resolve(result); }
      overlay.querySelector('[data-dialog="keep"]').addEventListener("click", function () { close(false); });
      overlay.querySelector('[data-dialog="confirm"]').addEventListener("click", function () { close(true); });
      document.body.appendChild(overlay);
      overlay.querySelector('[data-dialog="keep"]').focus();
    });
  }

  /* One delegated click handler for every Cancel button inside container.
     onCancelled(updatedRequest) lets the host list refresh itself. */
  function bindCancelButtons(container, onCancelled) {
    container.addEventListener("click", async function (ev) {
      var btn = ev.target.closest && ev.target.closest("[data-cancel-id]");
      if (!btn || !container.contains(btn)) return;
      var id = Number(btn.getAttribute("data-cancel-id"));
      if (!(await confirmCancel())) return;
      btn.disabled = true;
      try {
        var updated = await cancelRequest(id);
        showToast("Request cancelled");
        if (onCancelled) onCancelled(updated);
      } catch (err) {
        btn.disabled = false;
        showToast(err.message, "error");
      }
    });
  }

  /* ---------- Leave balance card (US-04) ---------- */
  function renderBalanceCard(b) {
    var pct = b.allowance > 0 ? Math.min(100, Math.round((b.used / b.allowance) * 100)) : 0;
    return (
      '<div class="card balance-card" data-testid="balance-card">' +
      '<div class="balance-label">Leave balance</div>' +
      '<div class="balance-figure"><span class="balance-remaining">' + esc(b.remaining) + "</span>" +
      '<span class="balance-of">remaining of ' + esc(b.allowance) + " days</span></div>" +
      '<div class="progress" role="progressbar" aria-label="Leave used" aria-valuemin="0" aria-valuemax="' +
      esc(b.allowance) + '" aria-valuenow="' + esc(b.used) + '">' +
      '<div class="progress-bar" style="width:' + pct + '%"></div></div>' +
      '<div class="help">' + esc(b.used) + " approved day" + (b.used === 1 ? "" : "s") + " used this year. Pending requests are not counted here.</div>" +
      "</div>"
    );
  }

  async function loadBalance(container) {
    container.innerHTML = '<div class="card balance-card"><div class="skeleton"></div></div>';
    try {
      var b = await apiJson("/api/balance");
      container.innerHTML = renderBalanceCard(b);
    } catch (err) {
      container.innerHTML = '<div class="alert" role="alert">Could not load your leave balance. Try refreshing the page.</div>';
    }
  }

  /* ---------- Login and home ---------- */

  function renderLogin(notice) {
    hideLeave();
    root().innerHTML =
      '<div class="login-layout">' +
      '<aside class="login-brand">' +
      '<div class="brand-mark">' + LEAF_ICON + "Leaf Leave</div>" +
      "<div><h2>Time off, made simple.</h2><p>Request leave, check your balance and get answers from your manager in one calm place.</p></div>" +
      '<div class="brand-dots"><span></span><span></span><span></span></div>' +
      "</aside>" +
      '<main class="login-panel"><div class="login-card">' +
      "<h1>Welcome back</h1>" +
      '<p class="muted">Sign in to manage your leave.</p>' +
      '<form id="login-form" novalidate>' +
      '<div id="login-alert" class="alert' + (notice ? "" : " hidden") + '" role="alert">' + esc(notice || "") + "</div>" +
      '<div class="field" id="f-username"><label for="username">Username</label>' +
      '<input id="username" name="username" autocomplete="username" autofocus>' +
      '<div class="field-error" id="e-username"></div></div>' +
      '<div class="field" id="f-password"><label for="password">Password</label>' +
      '<input id="password" name="password" type="password" autocomplete="current-password">' +
      '<div class="field-error" id="e-password"></div></div>' +
      '<button class="btn btn-primary btn-block" id="login-submit" type="submit">Sign in</button>' +
      "</form>" +
      '<div class="demo-hint">Demo accounts: <code>employee / employee123</code> or <code>manager / manager123</code></div>' +
      "</div></main></div>";
    document.getElementById("login-form").addEventListener("submit", onLoginSubmit);
  }

  function setFieldError(name, message) {
    document.getElementById("f-" + name).classList.toggle("invalid", !!message);
    document.getElementById("e-" + name).textContent = message || "";
  }

  function showLoginError(message) {
    var el = document.getElementById("login-alert");
    el.textContent = message;
    el.classList.remove("hidden");
  }

  function onLoginSubmit(event) {
    event.preventDefault();
    var username = document.getElementById("username").value.trim();
    var password = document.getElementById("password").value;
    document.getElementById("login-alert").classList.add("hidden");
    setFieldError("username", username ? "" : "Enter your username.");
    setFieldError("password", password ? "" : "Enter your password.");
    if (!username || !password) return Promise.resolve();

    var btn = document.getElementById("login-submit");
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Signing in…';
    return api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ username: username, password: password }),
    })
      .then(function (res) {
        return res.json().then(function (data) {
          if (!res.ok) throw new Error(data.detail || "Incorrect username or password");
          sessionStorage.setItem(TOKEN_KEY, data.token);
          sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
          renderHome();
        });
      })
      .catch(function (err) {
        btn.disabled = false;
        btn.textContent = "Sign in";
        showLoginError(err.message === "Failed to fetch" ? "Could not reach the server. Try again." : err.message);
      });
  }

  function navFor(user) {
    var items = [{ key: "home", label: "Home", icon: HOME_ICON, current: true }];
    if (user.role === "manager") items.push({ key: "approvals", label: "Approvals", icon: CAL_ICON });
    else {
      items.push({ key: "leave-list", label: "My leave", icon: CAL_ICON });
      items.push({ key: "leave", label: "Apply for leave", icon: CAL_ICON });
    }
    return items;
  }

  function renderHome() {
    hideLeave();
    var user = getUser();
    if (!user || !getToken()) return renderLogin();
    var isManager = user.role === "manager";
    var initials = user.full_name.split(/\s+/).map(function (p) { return p[0]; }).slice(0, 2).join("").toUpperCase();
    var nav = navFor(user).map(function (i) {
      return '<a href="#" data-nav="' + i.key + '"' + (i.current ? ' aria-current="page"' : "") + ">" + i.icon + esc(i.label) + "</a>";
    }).join("");
    var body = isManager
      ? '<div class="card empty">' + CAL_ICON + "<h3>No requests waiting</h3><p class=\"muted\">When your team submits leave, requests to approve will appear here.</p></div>"
      : '<div id="balance-slot"></div>';

    root().innerHTML =
      '<div class="shell">' +
      '<aside class="sidebar"><div class="brand-mark">' + LEAF_ICON + "Leaf Leave</div>" +
      '<nav class="nav" aria-label="Main">' + nav + "</nav></aside>" +
      '<div class="main"><header class="topbar"><span class="muted" id="role-label">' +
      (isManager ? "Manager workspace" : "Employee workspace") + "</span>" +
      '<div class="user-chip"><div class="avatar">' + esc(initials) + "</div>" +
      '<div class="user-meta"><strong id="user-name">' + esc(user.full_name) + "</strong>" +
      '<span class="chip ' + esc(user.role) + '" id="role-chip">' + (isManager ? "Manager" : "Employee") + "</span></div>" +
      '<button class="btn btn-secondary" id="signout" type="button">Sign out</button></div></header>' +
      '<main class="content"><div class="page-header"><h1 id="home-title">' +
      (isManager ? "Team approvals" : "My leave") + "</h1>" +
      '<p class="muted">Hello, ' + esc(user.full_name.split(" ")[0]) + ". " +
      (isManager ? "Here is what needs your attention." : "Here is your time off at a glance.") + "</p></div>" +
      body + "</main></div></div>";
    document.getElementById("signout").addEventListener("click", signOut);
    var homeLink = document.querySelector('.nav a[data-nav="home"]');
    if (homeLink) homeLink.addEventListener("click", function (e) { e.preventDefault(); renderHome(); });
    var approvalsLink = document.querySelector('.nav a[data-nav="approvals"]');
    if (approvalsLink) approvalsLink.addEventListener("click", function (e) { e.preventDefault(); showApprovals(); });
    var historyLink = document.querySelector('.nav a[data-nav="leave-list"]');
    if (historyLink) historyLink.addEventListener("click", function (e) { e.preventDefault(); showHistory(); });
    var leaveLink = root().querySelector('[data-nav="leave"]');
    if (leaveLink) leaveLink.addEventListener("click", function (ev) { ev.preventDefault(); showLeave(); });
    var slot = document.getElementById("balance-slot");
    if (slot) loadBalance(slot);
  }

  function signOut() {
    clearSession();
    renderLogin();
  }

  /* The apply-for-leave view lives beside #app in index.html. */
  function showLeave() {
    var view = document.getElementById("leave-view");
    if (!view) return;
    root().classList.add("hidden");
    view.classList.remove("hidden");
  }
  function hideLeave() {
    var view = typeof document !== "undefined" && document.getElementById("leave-view");
    if (!view) return;
    view.classList.add("hidden");
    root().classList.remove("hidden");
  }

  /* Start: validate any stored session against the server, otherwise show login. */
  function init() {
    if (!getToken()) return renderLogin();
    renderHome();
    return api("/api/auth/me").then(function (res) {
      if (res.ok) return res.json().then(function (u) {
        sessionStorage.setItem(USER_KEY, JSON.stringify(u));
        renderHome();
      });
    }).catch(function () {});
  }

  /* ---------- Apply-for-leave form wiring (US-02) ---------- */
  function wireLeave() {
    var form = document.getElementById("leave-form");
    if (!form) return;
    var fields = ["start_date", "end_date", "reason"];

    function leaveToken() {
      return getToken() || "demo-token";
    }
    function field(name) { return document.getElementById(name); }
    function values() {
      return {
        start_date: field("start_date").value,
        end_date: field("end_date").value,
        reason: field("reason").value
      };
    }
    function showErrors(errors) {
      fields.forEach(function (f) {
        document.getElementById(f + "-error").textContent = errors[f] || "";
        field(f).setAttribute("aria-invalid", errors[f] ? "true" : "false");
      });
    }
    function toast(text, isError) {
      var el = document.createElement("div");
      el.className = "toast" + (isError ? " toast-error" : "");
      el.textContent = text;
      document.getElementById("toasts").appendChild(el);
      setTimeout(function () { el.remove(); }, 4000);
    }
    function updateSummary() {
      var v = values();
      var box = document.getElementById("days-summary");
      if (v.start_date && v.end_date && v.end_date >= v.start_date) {
        var n = countWorkingDays(v.start_date, v.end_date);
        box.textContent = "📅 " + n + " working day" + (n === 1 ? "" : "s") + " will be requested";
        box.hidden = false;
      } else {
        box.hidden = true;
      }
    }

    ["start_date", "end_date"].forEach(function (f) { field(f).addEventListener("change", updateSummary); });
    fields.forEach(function (f) {
      field(f).addEventListener("blur", function () { showErrors(validateForm(values())); });
    });
    form.addEventListener("reset", function () {
      showErrors({});
      document.getElementById("form-error").hidden = true;
      document.getElementById("days-summary").hidden = true;
    });
    var back = document.getElementById("leave-back");
    if (back) back.addEventListener("click", function (ev) { ev.preventDefault(); renderHome(); });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var banner = document.getElementById("form-error");
      banner.hidden = true;
      var errors = validateForm(values());
      showErrors(errors);
      if (Object.keys(errors).length) return;
      var btn = document.getElementById("submit-btn");
      btn.disabled = true;
      fetch("/api/leave", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + leaveToken() },
        body: JSON.stringify(values())
      })
        .then(function (res) { return res.json().then(function (body) { return { ok: res.ok, body: body }; }); })
        .then(function (r) {
          if (r.ok) {
            toast(toastMessage(r.body), false);
            form.reset();
            return;
          }
          var detail = r.body.detail;
          if (typeof detail === "object" && detail) {
            showErrors(detail);
            if (detail.balance) { banner.textContent = "⚠️ " + detail.balance; banner.hidden = false; }
          } else {
            banner.textContent = "⚠️ " + (detail || "Something went wrong. Please try again.");
            banner.hidden = false;
          }
        })
        .catch(function () {
          toast("Could not reach the server. Check your connection and retry.", true);
        })
        .then(function () { btn.disabled = false; });
    });
  }

  var exported = {
    init: init, renderLogin: renderLogin, renderHome: renderHome, api: api, signOut: signOut, onLoginSubmit: onLoginSubmit,
    renderEmptyState: renderEmptyState, renderApprovalCard: renderApprovalCard, renderApprovalsList: renderApprovalsList,
    decideRequest: decideRequest, loadApprovalsPage: loadApprovalsPage, showApprovals: showApprovals,
    renderHistoryList: renderHistoryList, loadHistoryPage: loadHistoryPage, showHistory: showHistory, statusChip: statusChip,
    showLeave: showLeave, hideLeave: hideLeave,
    countWorkingDays: countWorkingDays, validateForm: validateForm, toastMessage: toastMessage,
    renderBalanceCard: renderBalanceCard, loadBalance: loadBalance,
    renderCancelButton: renderCancelButton, cancelRequest: cancelRequest, confirmCancel: confirmCancel,
    bindCancelButtons: bindCancelButtons
  };
  if (typeof module !== "undefined" && module.exports) module.exports = exported;
  if (typeof window !== "undefined") {
    window.LeaveApp = exported;
    wireLeave();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else if (!(typeof process !== "undefined" && process.env && process.env.VITEST)) init();
  }
})();
