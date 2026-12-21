import { describe, it, expect, beforeEach, vi } from "vitest";
import { createRequire } from "module";

const require = createRequire(import.meta.url);

function load() {
  return require("../app.js");
}

const ITEMS = [
  { id: 2, start_date: "2030-03-04", end_date: "2030-03-06", days: 3, reason: "Family trip", status: "approved", manager_comment: "Enjoy!", created_at: "2030-01-03T10:00:00Z" },
  { id: 1, start_date: "2030-02-04", end_date: "2030-02-04", days: 1, reason: "Dentist", status: "rejected", manager_comment: null, created_at: "2030-01-02T10:00:00Z" },
];

beforeEach(() => {
  document.body.innerHTML = '<div id="app"></div><div id="box"></div>';
  window.localStorage.setItem("token", "t");
});

describe("My leave history page", () => {
  it("US5-AC1 renders dates, working days, reason, status chip and manager comment", () => {
    const { renderHistoryList } = load();
    const box = document.getElementById("box");
    renderHistoryList(box, ITEMS, "");
    const text = box.textContent;
    expect(text).toContain("2030-03-04 to 2030-03-06");
    expect(text).toContain("Family trip");
    expect(text).toContain("Enjoy!");
    expect(box.querySelectorAll("tbody tr").length).toBe(2);
    expect(box.querySelector(".chip-approved").textContent).toContain("Approved");
  });

  it("US5-AC2 shows a distinct chip per status", () => {
    const { statusChip } = load();
    for (const s of ["pending", "approved", "rejected", "cancelled"]) {
      expect(statusChip(s)).toContain("chip-" + s);
    }
  });

  it("US5-AC3 clicking a filter chip calls the API with that status", async () => {
    const { loadHistoryPage } = load();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => [] });
    globalThis.fetch = fetchMock;
    const box = document.getElementById("box");
    await loadHistoryPage(box);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/leave");
    box.querySelector('[data-filter="approved"]').click();
    await new Promise((r) => setTimeout(r, 0));
    expect(fetchMock.mock.calls[1][0]).toBe("/api/leave?status=approved");
    expect(box.querySelector('[data-filter="approved"]').getAttribute("aria-pressed")).toBe("true");
  });

  it("US5-AC4 empty state offers an Apply for leave prompt", () => {
    const { renderHistoryList } = load();
    const box = document.getElementById("box");
    renderHistoryList(box, [], "");
    expect(box.querySelector("[data-testid=history-empty]")).not.toBeNull();
    expect(box.querySelector('[data-action="apply"]').textContent).toBe("Apply for leave");
  });

  it("US5-AC4 shows an error alert when loading fails", async () => {
    const { loadHistoryPage } = load();
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({ detail: "Boom" }) });
    const box = document.getElementById("box");
    await loadHistoryPage(box);
    expect(box.querySelector(".alert").textContent).toContain("Boom");
  });
});
