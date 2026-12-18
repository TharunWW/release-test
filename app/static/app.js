/* Leaf Leave frontend: login, role-based home, sign out, apply for leave. */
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
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function root() { return document.getElementById("app"); }
  function getToken() { return sessionStorage.getItem(TOKEN_KEY); }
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
    var items = [{ label: "Home", icon: HOME_ICON, current: true }];
    if (user.role === "manager") items.push({ label: "Approvals", icon: CAL_ICON });
    else {
      items.push({ label: "My leave", icon: CAL_ICON });
      items.push({ label: "Apply for leave", icon: CAL_ICON, leave: true });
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
      return '<a href="#"' + (i.current ? ' aria-current="page"' : "") + (i.leave ? ' data-nav="leave"' : "") + ">" + i.icon + esc(i.label) + "</a>";
    }).join("");
    var body = isManager
      ? '<div class="card empty">' + CAL_ICON + "<h3>No requests waiting</h3><p class=\"muted\">When your team submits leave, requests to approve will appear here.</p></div>"
      : '<div class="card empty">' + CAL_ICON + "<h3>No leave requested yet</h3><p class=\"muted\">Your balance and requests will appear here once leave is available.</p></div>";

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
    var leaveLink = root().querySelector('[data-nav="leave"]');
    if (leaveLink) leaveLink.addEventListener("click", function (ev) { ev.preventDefault(); showLeave(); });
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
      return getToken() || localStorage.getItem("token") || "demo-token";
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
    showLeave: showLeave, hideLeave: hideLeave,
    countWorkingDays: countWorkingDays, validateForm: validateForm, toastMessage: toastMessage
  };
  if (typeof module !== "undefined" && module.exports) module.exports = exported;
  if (typeof window !== "undefined") {
    window.LeaveApp = exported;
    wireLeave();
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else if (!(typeof process !== "undefined" && process.env && process.env.VITEST)) init();
  }
})();
