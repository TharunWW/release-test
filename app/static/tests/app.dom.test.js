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

function load() {
  delete require.cache[appPath];
  require(appPath);
}

function fill(start, end, reason) {
  const f = document.getElementById("leave-form");
  f.start_date.value = start;
  f.end_date.value = end;
  f.reason.value = reason;
  return f;
}

function submit() {
  document.getElementById("leave-form").dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
}

function mockFetch(ok, body) {
  global.fetch = vi.fn(() => Promise.resolve({ ok, json: () => Promise.resolve(body) }));
}

describe("apply leave page behaviour", () => {
  beforeEach(() => {
    document.body.innerHTML = html.slice(html.indexOf("<body>") + 6, html.indexOf("</body>")).replace(/<script[^>]*><\/script>/, "");
    load();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("US2-AC1 shows live working-day summary and hides it for a bad range", () => {
    const f = fill("2030-01-07", "2030-01-11", "x");
    f.end_date.dispatchEvent(new Event("change"));
    const box = document.getElementById("days-summary");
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
    expect(document.getElementById("reason-error").textContent).toMatch(/required/);
    submit();
    expect(document.getElementById("start_date-error").textContent).toMatch(/required/);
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
    expect(document.getElementById("submit-btn").disabled).toBe(false);
  });

  it("US2-AC4 balance error is shown in the banner", async () => {
    mockFetch(false, { detail: { balance: "Insufficient leave balance" } });
    fill("2030-01-07", "2030-01-11", "Holiday");
    submit();
    await flush();
    await flush();
    const banner = document.getElementById("form-error");
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toContain("Insufficient leave balance");
  });

  it("US2-AC3 string server error is shown in the banner", async () => {
    mockFetch(false, { detail: "Nope" });
    fill("2030-01-07", "2030-01-11", "Holiday");
    submit();
    await flush();
    await flush();
    expect(document.getElementById("form-error").textContent).toContain("Nope");
  });

  it("US2-AC3 field errors from the server are shown inline", async () => {
    mockFetch(false, { detail: { reason: "Reason is required" } });
    fill("2030-01-07", "2030-01-11", "Holiday");
    submit();
    await flush();
    await flush();
    expect(document.getElementById("reason-error").textContent).toBe("Reason is required");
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
    document.getElementById("form-error").hidden = false;
    f.dispatchEvent(new Event("reset"));
    expect(document.getElementById("start_date-error").textContent).toBe("");
    expect(document.getElementById("form-error").hidden).toBe(true);
    expect(document.getElementById("days-summary").hidden).toBe(true);
  });
});
