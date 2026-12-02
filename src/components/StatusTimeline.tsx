import { Timeline, Tag } from 'tdesign-react';
import type { ReviewRecord } from '../types';
import { REVIEW_ACTION_LABEL } from '../lib/constants';
import { formatDateTime } from '../lib/format';
import { sortReviewRecords } from '../lib/timeline';

export interface StatusTimelineProps {
  records: ReviewRecord[];
}

/**
 * 详情侧栏的审核记录时间线（AC3）。
 * 渲染前显式按 created_at 倒序排列，不依赖接口返回顺序；
 * 时间戳直接写在每条记录的正文里，避免标签列与正文互相压盖。
 */
export function StatusTimeline({ records }: StatusTimelineProps) {
  const ordered = sortReviewRecords(records);
  return (
    <section className="detail-block" data-testid="review-timeline">
      <h3 className="detail-block__title">审核记录</h3>
      <Timeline className="review-timeline">
        {ordered.map((record) => (
          <Timeline.Item
            key={record.id}
            dotColor={record.created_at ? 'primary' : 'warning'}
          >
            <div
              className="review-timeline__item"
              data-testid="timeline-item"
              data-created-at={record.created_at ?? ''}
              data-seq={String(record.seq)}
            >
              <div className="review-timeline__head">
                <span className="review-timeline__time">
                  {formatDateTime(record.created_at)}
                </span>
                <Tag variant="light" theme="primary">
                  {REVIEW_ACTION_LABEL[record.action]}
                </Tag>
                <span className="review-timeline__operator">
                  {record.operator_name}（{record.operator_role}）
                </span>
              </div>
              {record.note ? (
                <div className="review-timeline__note">{record.note}</div>
              ) : null}
              {record.created_at ? null : (
                <div className="review-timeline__unknown">时间未知</div>
              )}
            </div>
          </Timeline.Item>
        ))}
      </Timeline>
    </section>
  );
}

export default StatusTimeline;
