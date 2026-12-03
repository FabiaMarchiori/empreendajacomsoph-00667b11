import { useEffect, useMemo, useState } from "react";
import { isRecent, NEW_WINDOW_DAYS } from "@/lib/novidades";

/** Re-evaluate at the next creation/expiry boundary without refetching records. */
export function useRecentRecords<T extends { created_at?: string | null }>(records: T[] | undefined) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const current = Date.now();
    const boundaries = (records ?? []).flatMap((record) => {
      const start = Date.parse(record.created_at ?? "");
      return [start, start + NEW_WINDOW_DAYS * 86400000 + 1];
    }).filter((time) => Number.isFinite(time) && time > current);
    const delay = Math.min(2147483647, ...boundaries.map((time) => time - current));
    const timer = boundaries.length ? window.setTimeout(() => setNow(Date.now()), delay) : undefined;
    const refresh = () => setNow(Date.now());
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [records, now]);
  return useMemo(() => records?.map((record) => ({
    ...record, isNew: isRecent(record.created_at, new Date(Math.max(now, Date.now()))),
  })), [records, now]);
}
