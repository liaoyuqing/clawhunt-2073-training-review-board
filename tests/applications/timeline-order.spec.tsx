import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { openDetail, renderPage } from '../helpers/renderPage';
import { isDescendingByTime, sortReviewRecords } from '../../src/lib/timeline';
import { StatusTimeline } from '../../src/components/StatusTimeline';
import { APPLICATIONS } from '../../src/mocks/fixtures/applications';
import type { ReviewRecord } from '../../src/types';

function record(
  over: Partial<ReviewRecord> & { id: string; created_at: string | null; seq: number },
): ReviewRecord {
  return {
    application_id: 'app-test',
    action: 'comment',
    operator_name: '测试审核员',
    operator_role: '招生审核员',
    ...over,
  };
}

/**
 * AC3：详情侧栏的审核记录时间线按时间倒序显示。
 *
 * 覆盖：乱序输入被排成倒序、同一时间戳按操作序号倒序、单条不报错、
 * 缺失时间戳排最后并标注「时间未知」、渲染后时间序列单调不增、跨时区按真实时刻比较。
 */
describe('AC3 时间线排序（纯函数层）', () => {
  it('乱序输入按 created_at 降序排列，最新在最上', () => {
    const input = [
      record({ id: 'a', created_at: '2026-03-01T09:00:00+08:00', seq: 1 }),
      record({ id: 'b', created_at: '2026-03-05T09:00:00+08:00', seq: 2 }),
      record({ id: 'c', created_at: '2026-03-03T09:00:00+08:00', seq: 3 }),
    ];
    expect(sortReviewRecords(input).map((r) => r.id)).toEqual(['b', 'c', 'a']);
  });

  it('同一时间戳按操作序号倒序', () => {
    const t = '2026-03-04T10:00:00+08:00';
    const input = [
      record({ id: 'x1', created_at: t, seq: 1 }),
      record({ id: 'x3', created_at: t, seq: 3 }),
      record({ id: 'x2', created_at: t, seq: 2 }),
    ];
    expect(sortReviewRecords(input).map((r) => r.id)).toEqual(['x3', 'x2', 'x1']);
  });

  it('只有一条记录时不报错且原样返回', () => {
    const one = [record({ id: 'only', created_at: '2026-03-02T12:00:00+08:00', seq: 1 })];
    const out = sortReviewRecords(one);
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe('only');
    expect(isDescendingByTime(out)).toBe(true);
  });

  it('时间戳缺失或非法时排最后', () => {
    const input = [
      record({ id: 'null-time', created_at: null, seq: 9 }),
      record({ id: 'early', created_at: '2026-03-01T08:00:00+08:00', seq: 1 }),
      record({ id: 'late', created_at: '2026-03-09T08:00:00+08:00', seq: 2 }),
      record({ id: 'bad-time', created_at: 'not-a-date', seq: 8 }),
    ];
    expect(sortReviewRecords(input).map((r) => r.id)).toEqual(['late', 'early', 'null-time', 'bad-time']);
  });

  it('排序不修改原数组', () => {
    const input = [
      record({ id: 'p', created_at: '2026-03-01T09:00:00+08:00', seq: 1 }),
      record({ id: 'q', created_at: '2026-03-02T09:00:00+08:00', seq: 2 }),
    ];
    const snapshot = input.map((r) => r.id);
    sortReviewRecords(input);
    expect(input.map((r) => r.id)).toEqual(snapshot);
  });

  it('跨时区时间按真实时刻比较', () => {
    const input = [
      record({ id: 'utc', created_at: '2026-03-05T00:30:00+00:00', seq: 1 }),
      record({ id: 'sh', created_at: '2026-03-05T08:00:00+08:00', seq: 2 }),
    ];
    // 00:30Z 即 08:30+08:00，晚于 08:00+08:00
    expect(sortReviewRecords(input).map((r) => r.id)).toEqual(['utc', 'sh']);
  });
});

describe('AC3 时间线渲染（组件层）', () => {
  it('渲染后的时间序列单调不增', () => {
    const records = [
      record({ id: 'r1', created_at: '2026-02-20T10:00:00+08:00', seq: 1 }),
      record({ id: 'r3', created_at: '2026-02-25T15:20:00+08:00', seq: 3 }),
      record({ id: 'r2', created_at: '2026-02-22T09:10:00+08:00', seq: 2 }),
    ];
    render(<StatusTimeline records={records} />);
    const items = screen.getAllByTestId('timeline-item');
    expect(items).toHaveLength(3);
    const times = items.map((el) => Date.parse(el.getAttribute('data-created-at') ?? ''));
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(items[0].getAttribute('data-seq')).toBe('3');
  });

  it('缺失时间戳的记录显示时间未知并排在最后', () => {
    const records = [
      record({ id: 'k1', created_at: '2026-02-20T10:00:00+08:00', seq: 1 }),
      record({ id: 'k2', created_at: null, seq: 2 }),
    ];
    render(<StatusTimeline records={records} />);
    const items = screen.getAllByTestId('timeline-item');
    expect(items[items.length - 1].textContent).toContain('时间未知');
  });

  it('详情侧栏里的时间线同样倒序', async () => {
    const { user } = await renderPage();
    const panel = await openDetail(user, 'app-011');
    const timeline = within(panel).getByTestId('review-timeline');
    const items = within(timeline).getAllByTestId('timeline-item');
    expect(items.length).toBe(3);
    const actions = items.map((el) => el.textContent ?? '');
    expect(actions[0]).toContain('安排面试');
    expect(actions[actions.length - 1]).toContain('提交申请');
    const times = items.map((el) => Date.parse(el.getAttribute('data-created-at') ?? ''));
    for (let i = 1; i < times.length; i += 1) {
      expect(times[i]).toBeLessThanOrEqual(times[i - 1]);
    }
  });

  it('数据源里所有申请的审核记录渲染后都满足单调不增', () => {
    for (const app of APPLICATIONS) {
      const { unmount } = render(<StatusTimeline records={app.review_records} />);
      const items = screen.getAllByTestId('timeline-item');
      const known = items
        .map((el) => el.getAttribute('data-created-at'))
        .filter((v): v is string => !!v)
        .map((v) => Date.parse(v));
      for (let i = 1; i < known.length; i += 1) {
        expect(known[i], `${app.id} 第 ${i} 条`).toBeLessThanOrEqual(known[i - 1]);
      }
      unmount();
    }
  });
});
