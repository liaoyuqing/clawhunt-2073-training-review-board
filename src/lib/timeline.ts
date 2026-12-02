import type { ReviewRecord } from '../types';

/**
 * 审核记录时间线排序（AC3）。
 *
 * 规则：
 * 1) 按 created_at 降序，最新在最上；
 * 2) 同一时间戳按 seq 降序（后发生的操作序号更大）；
 * 3) created_at 缺失或无法解析的记录排在最后，并标注「时间未知」；
 * 4) 排序在渲染层显式完成，不依赖接口返回顺序。
 */
export function sortReviewRecords(records: ReviewRecord[]): ReviewRecord[] {
  return records
    .map((record, index) => ({ record, index }))
    .sort((a, b) => {
      const ta = parseTime(a.record.created_at);
      const tb = parseTime(b.record.created_at);
      if (ta === null && tb === null) {
        if (b.record.seq !== a.record.seq) return b.record.seq - a.record.seq;
        return a.index - b.index;
      }
      if (ta === null) return 1;
      if (tb === null) return -1;
      if (tb !== ta) return tb - ta;
      if (b.record.seq !== a.record.seq) return b.record.seq - a.record.seq;
      return a.index - b.index;
    })
    .map((item) => item.record);
}

export function parseTime(iso: string | null): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  return Number.isNaN(t) ? null : t;
}

/** 渲染层用于校验「时间序列单调不增」的辅助函数 */
export function isDescendingByTime(records: ReviewRecord[]): boolean {
  const times = records.map((r) => parseTime(r.created_at));
  const known = times.filter((t): t is number => t !== null);
  for (let i = 1; i < known.length; i += 1) {
    if (known[i] > known[i - 1]) return false;
  }
  return true;
}
