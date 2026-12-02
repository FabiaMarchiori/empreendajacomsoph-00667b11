import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRecentRecords } from "./useRecentRecords";
const now = new Date("2026-12-02T12:00:00Z");
afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("live novelty expiry", () => {
  it("expires cached rows without fetching or navigating", () => {
    vi.useFakeTimers(); vi.setSystemTime(now);
    const records = [{ id: 1, created_at: new Date(now.getTime() - 30 * 86400000 + 1000).toISOString() }];
    const { result } = renderHook(() => useRecentRecords(records));
    expect(result.current?.[0].isNew).toBe(true);
    act(() => vi.advanceTimersByTime(1001));
    expect(result.current?.[0].isNew).toBe(false);
    expect(result.current?.[0].id).toBe(1);
  });
  it("rechecks after returning to a suspended tab", () => {
    vi.useFakeTimers(); vi.setSystemTime(now);
    const records = [{ created_at: now.toISOString() }, { created_at: null }];
    const { result } = renderHook(() => useRecentRecords(records));
    act(() => { vi.setSystemTime(now.getTime() + 31 * 86400000); window.dispatchEvent(new Event("focus")); });
    expect(result.current?.every(r => !r.isNew)).toBe(true);
  });
  it("handles future and invalid dates and refreshed records", () => {
    vi.useFakeTimers(); vi.setSystemTime(now);
    const { result, rerender } = renderHook(({ records }) => useRecentRecords(records), { initialProps: { records: [{ created_at: "invalid" }] } });
    expect(result.current?.[0].isNew).toBe(false);
    rerender({ records: [{ created_at: new Date(now.getTime() + 1000).toISOString() }] });
    expect(result.current?.[0].isNew).toBe(false);
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current?.[0].isNew).toBe(true);
  });
});
