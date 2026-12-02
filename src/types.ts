export type ApplicationStatus =
  | 'submitted'
  | 'screening'
  | 'interview'
  | 'accepted'
  | 'rejected'
  | 'withdrawn';

export type Track = '智能制造' | '绿色能源' | '数字消费' | '生物医药' | '跨境服务';

export type ReviewAction =
  | 'submitted'
  | 'screening_started'
  | 'interview_scheduled'
  | 'accepted'
  | 'rejected'
  | 'withdrawn'
  | 'comment';

export interface ReviewRecord {
  id: string;
  application_id: string;
  action: ReviewAction;
  operator_name: string;
  operator_role: string;
  /** ISO8601 带时区；缺省为 null，渲染时标注「时间未知」并排在最后 */
  created_at: string | null;
  /** 同一时间戳下的操作序号，倒序排列时作为次序键 */
  seq: number;
  note?: string;
}

export interface ApplicationAnswer {
  id: string;
  question: string;
  answer: string;
}

export interface ApplicationAttachment {
  id: string;
  name: string;
  kind: 'pdf' | 'sheet' | 'image';
  size_kb: number;
  uploaded_at: string;
}

export interface SignedUrl {
  url: string;
  expires_at: string;
}

export interface Application {
  id: string;
  cohort_id: string;
  cohort_name: string;
  /** 申请人展示名（虚构） */
  applicant_display_name: string;
  /** 企业简称（虚构） */
  company_short_name: string;
  is_member: boolean;
  member_company_summary: string | null;
  lead_summary: string | null;
  track: Track;
  submitted_at: string;
  /** 材料完整度：由答案覆盖率与附件覆盖率计算，0-100，只读 */
  material_completeness: number;
  status: ApplicationStatus;
  answers: ApplicationAnswer[];
  attachments: ApplicationAttachment[];
  review_records: ReviewRecord[];
  rejection_reason: string | null;
  interview_at: string | null;
  interview_mode: '线下' | '线上会议' | null;
}

export interface Cohort {
  id: string;
  name: string;
  period: string;
}
