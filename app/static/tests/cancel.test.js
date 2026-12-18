import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const app = require("../app.js");

const flush = () => new Promise((r) => setTimeout(r, 0));

describe("cancel button", () => {
  it("US6-AC1 offers Cancel on a pending request", () => {
    const html = app.renderCancelButton({ id: 7, status: "pending", start_date: "2030-01-07" });
    expect(html).toContain('data-cancel-id="7"');
  });

  it("US6-AC1 does not offer Cancel on decided or cancelled requests", () => {
    for (const status of ["approved", "rejected", "cancelled"]) {
      expect(app.renderCancelButton({ id: 1, status, start_date: "2030-01-07" })).toBe("");
    }
  });
});

describe("cancel flow", () => {
  let host;
  beforeEach(() => {
    sessionStorage.setItem("leave_token", "t");
    host = document.createElement("div");
    host.innerHTML = app.renderCancelButton({ id: 7, status: "pending", start_date: "2030-01-07" });
    document.body.appendChild(host);
  });
  afterEach(() => {
    host.remove();
    document.querySelectorAll(".dialog-overlay, #toast-host").forEach((e) => e.remove());
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("US6-AC2 confirming cancels, shows a success toast and notifies the list", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 7, status: "cancelled" }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const onCancelled = vi.fn();
    app.bindCancelButtons(host, onCancelled);

    host.querySelector("[data-cancel-id]").click();
    document.querySelector('[data-dialog="confirm"]').click();
    await flush();
    await flush();

    expect(fetchMock.mock.calls[0][0]).toBe("/api/leave/7/cancel");
    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
    expect(document.getElementById("toast-host").textContent).toContain("Request cancelled");
    expect(onCancelled).toHaveBeenCalledWith({ id: 7, status: "cancelled" });
  });

  it("US6-AC2 keeping the request makes no API call", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    app.bindCancelButtons(host, vi.fn());

    host.querySelector("[data-cancel-id]").click();
    document.querySelector('[data-dialog="keep"]').click();
    await flush();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(document.querySelector(".dialog-overlay")).toBeNull();
  });

  it("US6-AC2 a server error shows an error toast and re-enables the button", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ detail: "Only pending requests can be cancelled" }),
      })
    );
    app.bindCancelButtons(host, vi.fn());
    const btn = host.querySelector("[data-cancel-id]");

    btn.click();
    document.querySelector('[data-dialog="confirm"]').click();
    await flush();
    await flush();

    expect(document.getElementById("toast-host").textContent).toContain("Only pending requests");
    expect(btn.disabled).toBe(false);
  });
});
