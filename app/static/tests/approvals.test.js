import { describe, it, expect, beforeEach, vi } from "vitest";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

function load() {
  return require("../app.js");
}

beforeEach(() => {
  document.body.innerHTML = '<div id="toast-host"></div><div id="box"></div>';
  window.localStorage.setItem("token", "t");
});

describe("Team approvals page", () => {
  it("US3-AC6 shows the designed empty state when nothing is pending", () => {
    const { renderApprovalsList } = load();
    const box = document.getElementById("box");
    renderApprovalsList(box, []);
    expect(box.textContent).toContain("You're all caught up");
    expect(box.querySelector("[data-testid=empty-state]")).not.toBeNull();
  });

  it("US3-AC2 Approve button posts the decision with the comment and removes the card", async () => {
    const { renderApprovalsList } = load();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 1, status: "approved" }) });
    globalThis.fetch = fetchMock;
    const box = document.getElementById("box");
    renderApprovalsList(box, [
      { id: 1, employee_name: "Alice", start_date: "2030-03-04", end_date: "2030-03-06", days: 3, reason: "Trip", status: "pending" },
    ]);
    box.querySelector("textarea").value = "Enjoy";
    box.querySelector('button[data-action="approved"]').click();
    await new Promise((r) => setTimeout(r, 0));
    const [url, opts] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/approvals/1/decision");
    expect(JSON.parse(opts.body)).toEqual({ decision: "approved", comment: "Enjoy" });
    expect(box.textContent).toContain("You're all caught up");
  });

  it("US3-AC3 Reject button sends a rejected decision", async () => {
    const { renderApprovalsList } = load();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ id: 2, status: "rejected" }) });
    globalThis.fetch = fetchMock;
    const box = document.getElementById("box");
    renderApprovalsList(box, [
      { id: 2, employee_name: "Bob", start_date: "2030-04-08", end_date: "2030-04-08", days: 1, reason: "Dentist", status: "pending" },
    ]);
    box.querySelector('button[data-action="rejected"]').click();
    await new Promise((r) => setTimeout(r, 0));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ decision: "rejected", comment: null });
  });
});
