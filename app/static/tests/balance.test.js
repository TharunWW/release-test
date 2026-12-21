import { describe, it, expect, beforeEach, vi } from "vitest";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

beforeEach(() => {
  document.body.innerHTML = '<div id="box"></div>';
  window.localStorage.setItem("token", "t");
});

describe("Balance card", () => {
  it("US4-AC1 shows remaining of 20", async () => {
    const { loadBalance } = require("../app.js");
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ allowance: 20, used: 5, remaining: 15 }),
    });
    const box = document.getElementById("box");
    await loadBalance(box);
    expect(box.textContent).toContain("15");
    expect(box.textContent).toContain("remaining of 20");
    expect(box.querySelector("[role=progressbar]").getAttribute("aria-valuenow")).toBe("5");
  });

  it("shows an error state when the request fails", async () => {
    const { loadBalance } = require("../app.js");
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) });
    const box = document.getElementById("box");
    await loadBalance(box);
    expect(box.querySelector("[role=alert]")).not.toBeNull();
  });
});
