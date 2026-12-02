import { Tag, Progress } from 'tdesign-react';
import type { Application } from '../types';
import { formatDateTime } from '../lib/format';

export interface ApplicationCardProps {
  application: Application;
  onOpen: (application: Application) => void;
}

/**
 * 看板卡片：固定展示六项——申请人展示名、企业简称、是否会员、赛道、提交时间、材料完整度。
 * 材料完整度是系统计算的只读指标，不是人工评分，页面不提供修改入口。
 */
export function ApplicationCard({ application, onOpen }: ApplicationCardProps) {
  return (
    <div
      className="app-card"
      data-testid={`app-card-${application.id}`}
      data-application-id={application.id}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(application)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(application);
        }
      }}
    >
      <div className="app-card__row">
        <span className="app-card__name" data-field="applicant_display_name">
          {application.applicant_display_name}
        </span>
        <Tag
          className="app-card__member"
          theme={application.is_member ? 'success' : 'default'}
          variant="light"
          data-field="is_member"
        >
          {application.is_member ? '会员企业' : '非会员'}
        </Tag>
      </div>
      <div className="app-card__company" data-field="company_short_name">
        {application.company_short_name}
      </div>
      <div className="app-card__row app-card__meta">
        <Tag className="app-card__track" variant="light" theme="primary"
          data-field="track"
        >
          {application.track}
        </Tag>
        <span className="app-card__time" data-field="submitted_at">
          {formatDateTime(application.submitted_at)}
        </span>
      </div>
      <div className="app-card__row app-card__completeness">
        <span className="app-card__completeness-label">材料完整度</span>
        <Progress
          className="app-card__progress"
          percentage={application.material_completeness}
          theme="line"
          label={false}
        />
        <span className="app-card__completeness-value" data-field="material_completeness">
          {application.material_completeness}%
        </span>
      </div>
    </div>
  );
}

export default ApplicationCard;

