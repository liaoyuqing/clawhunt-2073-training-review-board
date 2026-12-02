import type { ApplicationStatus, ReviewAction } from '../types';

export const BOARD_COLUMNS: { status: ApplicationStatus; label: string }[] = [
  { status: 'submitted', label: '已提交' },
  { status: 'screening', label: '初审中' },
  { status: 'interview', label: '面试中' },
  { status: 'accepted', label: '已录取' },
  { status: 'rejected', label: '已拒绝' },
];

export const STATUS_LABEL: Record<ApplicationStatus, string> = {
  submitted: '已提交',
  screening: '初审中',
  interview: '面试中',
  accepted: '已录取',
  rejected: '已拒绝',
  withdrawn: '已撤回',
};

export const ALL_STATUSES: ApplicationStatus[] = [
  'submitted',
  'screening',
  'interview',
  'accepted',
  'rejected',
  'withdrawn',
];

export const TRACKS = ['智能制造', '绿色能源', '数字消费', '生物医药', '跨境服务'] as const;

export const REVIEW_ACTION_LABEL: Record<ReviewAction, string> = {
  submitted: '提交申请',
  screening_started: '开始初审',
  interview_scheduled: '安排面试',
  accepted: '录取',
  rejected: '不录取',
  withdrawn: '撤回申请',
  comment: '补充备注',
};

export const REJECT_REASON_MIN = 5;
export const REJECT_REASON_MAX = 300;
export const REJECT_REASON_NOTICE = '原因不会发给申请人';

