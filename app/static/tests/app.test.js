import { describe, it, expect } from "vitest";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { countWorkingDays, validateForm, toastMessage } = require("../app.js");

describe("apply leave client", () => {
  it("US2-AC1 counts working days excluding weekends", () => {
    expect(countWorkingDays("2030-01-07", "2030-01-14")).toBe(6);
  });

  it("US2-AC3 flags missing fields inline", () => {
    const e = validateForm({ start_date: "", end_date: "", reason: " " });
    expect(Object.keys(e).sort()).toEqual(["end_date", "reason", "start_date"]);
  });

  it("US2-AC3 flags end before start", () => {
    const e = validateForm({ start_date: "2030-01-10", end_date: "2030-01-08", reason: "x" });
    expect(e.end_date).toMatch(/on or after/);
  });

  it("US2-AC5 confirmation toast reports days and status", () => {
    expect(toastMessage({ days: 3, status: "Pending" })).toBe("Request submitted: 3 working days · Pending");
  });
});
