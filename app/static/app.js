/* Leaf Leave frontend: login, role-based home, sign out. */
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
    else items.push({ label: "My leave", icon: CAL_ICON });
    return items;
  }

  function renderHome() {
    var user = getUser();
    if (!user || !getToken()) return renderLogin();
    var isManager = user.role === "manager";
    var initials = user.full_name.split(/\s+/).map(function (p) { return p[0]; }).slice(0, 2).join("").toUpperCase();
    var nav = navFor(user).map(function (i) {
      return '<a href="#"' + (i.current ? ' aria-current="page"' : "") + ">" + i.icon + esc(i.label) + "</a>";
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
  }

  function signOut() {
    clearSession();
    renderLogin();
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

  var exported = { init: init, renderLogin: renderLogin, renderHome: renderHome, api: api, signOut: signOut, onLoginSubmit: onLoginSubmit };
  if (typeof module !== "undefined" && module.exports) module.exports = exported;
  if (typeof window !== "undefined") {
    window.LeaveApp = exported;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
    else if (!(typeof process !== "undefined" && process.env && process.env.VITEST)) init();
  }
})();
