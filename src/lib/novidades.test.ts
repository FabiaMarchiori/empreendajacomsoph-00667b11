import { describe, it, expect } from "vitest";
import { isRecent, cleanCategory } from "./novidades";

const now = new Date("2026-12-02T12:00:00Z");
describe("isRecent", () => {
  it("marks records from the last 30 days as new", () => {
    expect(isRecent("2026-11-03T12:00:00Z", now)).toBe(true);
  });
  it("expires after 30 days", () => {
    expect(isRecent("2026-11-01T12:00:00Z", now)).toBe(false);
  });
  it("ignores missing dates", () => {
    expect(isRecent(null, now)).toBe(false);
  });
});
describe("cleanCategory", () => {
  it("removes trailing newlines so rows count in their category", () => {
    expect(cleanCategory("ACESSÓRIOS E LAÇOS\n")).toBe("ACESSÓRIOS E LAÇOS");
  });
});
