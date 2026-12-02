import { Drawer, Button, Tag, Space, Descriptions } from 'tdesign-react';
import type { Application, ApplicationAttachment, SignedUrl } from '../types';
import { STATUS_LABEL } from '../lib/constants';
import { formatDateTime } from '../lib/format';
import { StatusTimeline } from './StatusTimeline';
import { AttachmentPreview } from './AttachmentPreview';

export interface ApplicationDetailPanelProps {
  application: Application | null;
  onClose: () => void;
  onStartScreening: (application: Application) => void;
  onScheduleInterview: (application: Application) => void;
  onAccept: (application: Application) => void;
  onReject: (application: Application) => void;
  onRequestSignedUrl: (application: Application, attachment: ApplicationAttachment) => Promise<SignedUrl | null>;
}

/** 操作按钮按状态显示 */
function actionsFor(status: Application['status']) {
  return {
    startScreening: status === 'submitted',
    scheduleInterview: status === 'screening',
    accept: status === 'interview',
    reject: status === 'submitted' || status === 'screening' || status === 'interview',
  };
}

/**
 * 详情侧栏：答卷逐题展示、附件预览与下载、会员企业摘要或线索摘要、审核记录时间线。
 * 侧栏只展示系统计算的只读指标（如材料完整度），不提供任何打分或排名控件。
 */
export function ApplicationDetailPanel(props: ApplicationDetailPanelProps) {
  const { application, onClose } = props;
  const actions = application ? actionsFor(application.status) : null;

  return (
    <Drawer
      visible={!!application}
      size="720px"
      header={application ? `申请详情 · ${application.applicant_display_name}` : '申请详情'}
      onClose={onClose}
      footer={
        application && actions ? (
          <Space>
            {actions.startScreening ? (
              <span data-testid="action-start-screening">
                <Button theme="primary" onClick={() => props.onStartScreening(application)}>
                  开始初审
                </Button>
              </span>
            ) : null}
            {actions.scheduleInterview ? (
              <span data-testid="action-schedule-interview">
                <Button theme="primary" onClick={() => props.onScheduleInterview(application)}>
                  进入面试
                </Button>
              </span>
            ) : null}
            {actions.accept ? (
              <span data-testid="action-accept">
                <Button theme="success" onClick={() => props.onAccept(application)}>
                  录取
                </Button>
              </span>
            ) : null}
            {actions.reject ? (
              <span data-testid="action-reject">
                <Button theme="danger" variant="outline" onClick={() => props.onReject(application)}>
                  不录取
                </Button>
              </span>
            ) : null}
          </Space>
        ) : null
      }
    >
      {application ? (
        <div className="detail-panel" data-testid="detail-panel" data-application-id={application.id}>
          <Descriptions className="detail-descriptions" column={2} size="small">
            <Descriptions.DescriptionsItem label="状态">
              <Tag variant="light" data-field="status">
                {STATUS_LABEL[application.status]}
              </Tag>
            </Descriptions.DescriptionsItem>
            <Descriptions.DescriptionsItem label="赛道">
              <span data-field="track">{application.track}</span>
            </Descriptions.DescriptionsItem>
            <Descriptions.DescriptionsItem label="企业简称">
              <span data-field="company_short_name">{application.company_short_name}</span>
            </Descriptions.DescriptionsItem>
            <Descriptions.DescriptionsItem label="是否会员">
              <span data-field="is_member">
                {application.is_member ? '会员企业' : '非会员'}
              </span>
            </Descriptions.DescriptionsItem>
            <Descriptions.DescriptionsItem label="提交时间">
              <span data-field="submitted_at">{formatDateTime(application.submitted_at)}</span>
            </Descriptions.DescriptionsItem>
            <Descriptions.DescriptionsItem label="材料完整度">
              <span data-field="material_completeness">
                {application.material_completeness}%
              </span>
            </Descriptions.DescriptionsItem>
            {application.interview_at ? (
              <Descriptions.DescriptionsItem label="面试安排">
                <span data-field="interview_at">
                  {formatDateTime(application.interview_at)} · {application.interview_mode}
                </span>
              </Descriptions.DescriptionsItem>
            ) : null}
            {application.rejection_reason ? (
              <Descriptions.DescriptionsItem label="内部原因">
                <span data-field="rejection_reason">{application.rejection_reason}</span>
              </Descriptions.DescriptionsItem>
            ) : null}
          </Descriptions>

          <section className="detail-block" data-testid="answer-list">
            <h3 className="detail-block__title">答卷</h3>
            <ol className="answer-list">
              {application.answers.map((item) => (
                <li key={item.id} className="answer-item" data-testid="answer-item">
                  <div className="answer-item__question">{item.question}</div>
                  <div className="answer-item__answer">
                    {item.answer.trim() ? item.answer : '（未作答）'}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <AttachmentPreview
            attachments={application.attachments}
            onRequestSignedUrl={(attachment) =>
              props.onRequestSignedUrl(application, attachment)
            }
          />

          <section className="detail-block" data-testid="company-summary">
            <h3 className="detail-block__title">
              {application.is_member ? '会员企业摘要' : '线索摘要'}
            </h3>
            <p className="detail-summary">
              {application.is_member
                ? application.member_company_summary
                : application.lead_summary}
            </p>
          </section>

          <StatusTimeline records={application.review_records} />
        </div>
      ) : null}
    </Drawer>
  );
}

export default ApplicationDetailPanel;

