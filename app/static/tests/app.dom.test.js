// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createRequire } from "module";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const appPath = path.join(here, "..", "app.js");
const html = fs.readFileSync(path.join(here, "..", "index.html"), "utf8");

const flush = () => new Promise((r) => setTimeout(r, 0));
const el = (id) => document.getElementById(id);

function load() {
  delete require.cache[appPath];
  require(appPath);
}

function fill(start, end, reason) {
  el("start_date").value = start;
  el("end_date").value = end;
  el("reason").value = reason;
  return {
    start_date: el("start_date"),
    end_date: el("end_date"),
    reason: el("reason"),
    form: el("leave-form")
  };
}

function submit() {
  el("leave-form").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
}

function mockFetch(ok, body) {
  global.fetch = vi.fn(() => Promise.resolve({ ok, json: () => Promise.resolve(body) }));
}

describe("apply leave page behaviour", () => {
  beforeEach(() => {
    const start = html.indexOf("<body>") + 6;
    document.body.innerHTML = html
      .slice(start, html.indexOf("</body>"))
      .replace(/<script[^>]*><\/script>/, "");
    load();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("US2-AC1 shows live working-day summary and hides it for a bad range", () => {
    const f = fill("2030-01-07", "2030-01-11", "x");
    f.end_date.dispatchEvent(new Event("change"));
    const box = el("days-summary");
    expect(box.hidden).toBe(false);
    expect(box.textContent).toContain("5 working days");
    fill("2030-01-07", "2030-01-07", "x").end_date.dispatchEvent(new Event("change"));
    expect(box.textContent).toContain("1 working day will");
    fill("2030-01-10", "2030-01-08", "x").end_date.dispatchEvent(new Event("change"));
    expect(box.hidden).toBe(true);
  });

  it("US2-AC3 blur and submit show inline errors without calling the API", () => {
    mockFetch(true, {});
    const f = fill("", "", "");
    f.reason.dispatchEvent(new Event("blur"));
    expect(el("reason-error").textContent).toMatch(/required/);
    submit();
    expect(el("start_date-error").textContent).toMatch(/required/);
    expect(f.start_date.getAttribute("aria-invalid")).toBe("true");
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("US2-AC5 successful submit posts with token, toasts and resets", async () => {
    mockFetch(true, { days: 5, status: "Pending" });
    const f = fill("2030-01-07", "2030-01-11", "Holiday");
    submit();
    await flush();
    await flush();
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toBe("/api/leave");
    expect(opts.headers.Authorization).toBe("Bearer demo-token");
    expect(document.querySelector(".toast").textContent).toContain("5 working days · Pending");
    expect(f.reason.value).toBe("");
    expect(el("submit-btn").disabled).toBe(false);
  });

  it("US2-AC4 balance error is shown in the banner", async () => {
    mockFetch(false, { detail: { balance: "Insufficient leave balance" } });
    fill("2030-01-07", "2030-01-11", "Holiday");
    submit();
    await flush();
    await flush();
    const banner = el("form-error");
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toContain("Insufficient leave balance");
  });

  it("US2-AC3 string server error is shown in the banner", async () => {
    mockFetch(false, { detail: "Nope" });
    fill("2030-01-07", "2030-01-11", "Holiday");
    submit();
    await flush();
    await flush();
    expect(el("form-error").textContent).toContain("Nope");
  });

  it("US2-AC3 field errors from the server are shown inline", async () => {
    mockFetch(false, { detail: { reason: "Reason is required" } });
    fill("2030-01-07", "2030-01-11", "Holiday");
    submit();
    await flush();
    await flush();
    expect(el("reason-error").textContent).toBe("Reason is required");
  });

  it("network failure shows an error toast", async () => {
    global.fetch = vi.fn(() => Promise.reject(new Error("down")));
    fill("2030-01-07", "2030-01-11", "Holiday");
    submit();
    await flush();
    await flush();
    expect(document.querySelector(".toast-error").textContent).toContain("Could not reach the server");
  });

  it("reset clears errors, banner and summary", () => {
    const f = fill("", "", "");
    submit();
    el("form-error").hidden = false;
    f.form.dispatchEvent(new Event("reset"));
    expect(el("start_date-error").textContent).toBe("");
    expect(el("form-error").hidden).toBe(true);
    expect(el("days-summary").hidden).toBe(true);
  });
});
