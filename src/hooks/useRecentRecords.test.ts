import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useRecentRecords } from './useRecentRecords';
afterEach(()=>vi.useRealTimers());
describe('supplier novelty expiry',()=>{
 it('removes only the badge at 30 days without dropping a supplier',()=>{
  vi.useFakeTimers();vi.setSystemTime(new Date('2026-12-03T12:00:00Z'));
  const records=[{id:1,created_at:new Date(Date.now()-30*86400000+1000).toISOString()}];
  const {result}=renderHook(()=>useRecentRecords(records));
  expect(result.current?.[0].isNew).toBe(true);
  act(()=>vi.advanceTimersByTime(1002));
  expect(result.current).toHaveLength(1);
  expect(result.current?.[0].isNew).toBe(false);
 });
});
