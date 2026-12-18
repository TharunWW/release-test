// US-1 Login: frontend tests. Each test name carries its acceptance-criteria tag.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const app = require("../app/static/app.js");

function jsonResponse(status, data) {
  return Promise.resolve({ status: status, ok: status >= 200 && status < 300, json: () => Promise.resolve(data) });
}

const flush = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div>';
  sessionStorage.clear();
  vi.restoreAllMocks();
});

async function submitLogin(username, password) {
  app.renderLogin();
  document.getElementById("username").value = username;
  document.getElementById("password").value = password;
  document.getElementById("login-form").dispatchEvent(new Event("submit", { cancelable: true }));
  await flush();
}

describe("US-1 login screen", () => {
  it("US1-AC1 shows the employee home after an employee signs in", async () => {
    global.fetch = vi.fn(() =>
      jsonResponse(200, { token: "t1", user: { id: 1, username: "employee", full_name: "Eva Employee", role: "employee" } })
    );
    await submitLogin("employee", "employee123");
    expect(document.getElementById("home-title").textContent).toBe("My leave");
    expect(document.getElementById("role-chip").textContent).toBe("Employee");
    expect(sessionStorage.getItem("leave_token")).toBe("t1");
  });

  it("US1-AC1 shows the manager home after a manager signs in", async () => {
    global.fetch = vi.fn(() =>
      jsonResponse(200, { token: "t2", user: { id: 2, username: "manager", full_name: "Max Manager", role: "manager" } })
    );
    await submitLogin("manager", "manager123");
    expect(document.getElementById("home-title").textContent).toBe("Team approvals");
    expect(document.getElementById("role-chip").textContent).toBe("Manager");
  });

  it("US1-AC2 shows an error and stays on login for wrong credentials", async () => {
    global.fetch = vi.fn(() => jsonResponse(401, { detail: "Incorrect username or password" }));
    await submitLogin("employee", "bad");
    const alert = document.getElementById("login-alert");
    expect(alert.classList.contains("hidden")).toBe(false);
    expect(alert.textContent).toBe("Incorrect username or password");
    expect(document.getElementById("login-form")).not.toBeNull();
    expect(sessionStorage.getItem("leave_token")).toBeNull();
  });

  it("US1-AC2 shows inline errors and does not call the server for empty fields", async () => {
    global.fetch = vi.fn();
    await submitLogin("", "");
    expect(global.fetch).not.toHaveBeenCalled();
    expect(document.getElementById("e-username").textContent).toBe("Enter your username.");
    expect(document.getElementById("e-password").textContent).toBe("Enter your password.");
  });

  it("US1-AC4 redirects to login when an API call returns 401", async () => {
    sessionStorage.setItem("leave_token", "stale");
    sessionStorage.setItem(
      "leave_user",
      JSON.stringify({ id: 1, username: "employee", full_name: "Eva Employee", role: "employee" })
    );
    app.renderHome();
    global.fetch = vi.fn(() => jsonResponse(401, { detail: "Invalid or expired session" }));
    await app.api("/api/auth/me").catch(() => {});
    expect(document.getElementById("login-form")).not.toBeNull();
    expect(document.getElementById("login-alert").textContent).toContain("session has expired");
    expect(sessionStorage.getItem("leave_token")).toBeNull();
  });
});
