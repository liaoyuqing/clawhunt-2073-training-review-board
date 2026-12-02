import type { Application, ApplicationStatus, Cohort, ReviewRecord, Track } from '../../types';
import { computeMaterialCompleteness } from '../../lib/completeness';

export const COHORTS: Cohort[] = [
  { id: 'cohort-2026-spring', name: '2026 春季产业训练营', period: '2026-03 至 2026-06' },
  { id: 'cohort-2026-autumn', name: '2026 秋季产业训练营', period: '2026-09 至 2026-12' },
];

const QUESTIONS = [
  '本企业的核心业务与本训练营赛道的匹配点是什么？',
  '当前阶段最希望借助训练营解决的一个问题是什么？',
  '项目负责人可投入的时间与团队规模？',
  '是否已完成一轮种子轮融资？资金主要用途？',
  '计划在训练营期间落地的第一个里程碑是什么？',
];

const ATTACHMENT_TEMPLATES = [
  { name: '企业简介-商业计划书.pdf', kind: 'pdf' as const },
  { name: '近两年营收结构表.xlsx', kind: 'sheet' as const },
  { name: '核心产品线说明.pdf', kind: 'pdf' as const },
  { name: '主理人合影.png', kind: 'image' as const },
  { name: '资质与荣誉清单.pdf', kind: 'pdf' as const },
];

interface Seed {
  id: string;
  name: string;
  company: string;
  member: boolean;
  track: Track;
  status: ApplicationStatus;
  submittedAt: string;
  /** 答卷已答条数 */
  answered: number;
  /** 附件齐备条数 */
  attached: number;
  /** 审核记录：动作 / 操作人 / 角色 / 时间 / 备注 / 同刻序号 */
  records: [string, string, string, string | null, string | undefined, number][];
}

const SEEDS: Seed[] = [
  { id: 'app-001', name: '沈知远', company: '启原智造', member: true, track: '智能制造', status: 'submitted', submittedAt: '2026-03-02T09:12:00+08:00', answered: 5, attached: 4, records: [['submitted', '系统', '自动', '2026-03-02T09:12:00+08:00', undefined, 1]] },
  { id: 'app-002', name: '林蔚然', company: '海临新材', member: false, track: '绿色能源', status: 'submitted', submittedAt: '2026-03-03T14:41:00+08:00', answered: 4, attached: 3, records: [['submitted', '系统', '自动', '2026-03-03T14:41:00+08:00', undefined, 1]] },
  { id: 'app-003', name: '周砚青', company: '棠野生物', member: true, track: '生物医药', status: 'submitted', submittedAt: '2026-03-05T11:05:00+08:00', answered: 3, attached: 5, records: [['submitted', '系统', '自动', '2026-03-05T11:05:00+08:00', undefined, 1]] },
  { id: 'app-004', name: '苏未平', company: '衡川数科', member: false, track: '数字消费', status: 'submitted', submittedAt: '2026-03-06T16:20:00+08:00', answered: 2, attached: 2, records: [['submitted', '系统', '自动', '2026-03-06T16:20:00+08:00', undefined, 1]] },
  { id: 'app-005', name: '邱见山', company: '澜序出海', member: false, track: '跨境服务', status: 'submitted', submittedAt: '2026-03-07T08:55:00+08:00', answered: 5, attached: 5, records: [['submitted', '系统', '自动', '2026-03-07T08:55:00+08:00', undefined, 1]] },

  { id: 'app-006', name: '顾允之', company: '泊宁智造', member: true, track: '智能制造', status: 'screening', submittedAt: '2026-02-24T10:00:00+08:00', answered: 5, attached: 4, records: [['submitted', '系统', '自动', '2026-02-24T10:00:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-26T09:30:00+08:00', '材料基本齐备', 1]] },
  { id: 'app-007', name: '闻知微', company: '砚白新能源', member: false, track: '绿色能源', status: 'screening', submittedAt: '2026-02-25T13:18:00+08:00', answered: 4, attached: 3, records: [['submitted', '系统', '自动', '2026-02-25T13:18:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-27T15:02:00+08:00', undefined, 1]] },
  { id: 'app-008', name: '崔怀瑾', company: '南屿生物', member: true, track: '生物医药', status: 'screening', submittedAt: '2026-02-26T08:44:00+08:00', answered: 5, attached: 5, records: [['submitted', '系统', '自动', '2026-02-26T08:44:00+08:00', undefined, 1], ['screening_started', '卢明澜', '审核主管', '2026-02-28T10:20:00+08:00', '赛道匹配，转初审', 1]] },
  { id: 'app-009', name: '邹亦禾', company: '拾光优选', member: false, track: '数字消费', status: 'screening', submittedAt: '2026-02-27T17:03:00+08:00', answered: 3, attached: 4, records: [['submitted', '系统', '自动', '2026-02-27T17:03:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-03-01T11:11:00+08:00', undefined, 1]] },
  { id: 'app-010', name: '方听澜', company: '星桥跨境', member: true, track: '跨境服务', status: 'screening', submittedAt: '2026-02-28T09:37:00+08:00', answered: 2, attached: 3, records: [['submitted', '系统', '自动', '2026-02-28T09:37:00+08:00', undefined, 1], ['screening_started', '卢明澜', '审核主管', '2026-03-02T14:25:00+08:00', '待补充赛道说明', 1]] },

  { id: 'app-011', name: '江秉烛', company: '钧材智造', member: true, track: '智能制造', status: 'interview', submittedAt: '2026-02-18T09:00:00+08:00', answered: 5, attached: 5, records: [['submitted', '系统', '自动', '2026-02-18T09:00:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-19T10:00:00+08:00', undefined, 1], ['interview_scheduled', '卢明澜', '审核主管', '2026-02-21T16:30:00+08:00', '线下，第三会议室', 1]] },
  { id: 'app-012', name: '卫南星', company: '洪流能源', member: false, track: '绿色能源', status: 'interview', submittedAt: '2026-02-19T11:26:00+08:00', answered: 4, attached: 4, records: [['submitted', '系统', '自动', '2026-02-19T11:26:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-20T09:40:00+08:00', undefined, 1], ['interview_scheduled', '卢明澜', '审核主管', '2026-02-22T15:00:00+08:00', '线上会议', 1]] },
  { id: 'app-013', name: '蒋雨眠', company: '百草维新', member: true, track: '生物医药', status: 'interview', submittedAt: '2026-02-20T14:52:00+08:00', answered: 5, attached: 3, records: [['submitted', '系统', '自动', '2026-02-20T14:52:00+08:00', undefined, 1], ['screening_started', '卢明澜', '审核主管', '2026-02-21T10:10:00+08:00', undefined, 1], ['interview_scheduled', '卢明澜', '审核主管', '2026-02-23T09:30:00+08:00', '线下，第一会议室', 1]] },
  { id: 'app-014', name: '白鹭洲', company: '浮生内容', member: false, track: '数字消费', status: 'interview', submittedAt: '2026-02-21T08:15:00+08:00', answered: 3, attached: 5, records: [['submitted', '系统', '自动', '2026-02-21T08:15:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-22T11:00:00+08:00', undefined, 1], ['interview_scheduled', '程叙白', '招生审核员', '2026-02-23T14:00:00+08:00', '线上会议', 1]] },
  { id: 'app-015', name: '施砚舟', company: '万川丝路', member: true, track: '跨境服务', status: 'interview', submittedAt: '2026-02-22T16:44:00+08:00', answered: 5, attached: 4, records: [['submitted', '系统', '自动', '2026-02-22T16:44:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-23T10:20:00+08:00', undefined, 1], ['interview_scheduled', '卢明澜', '审核主管', '2026-02-24T09:00:00+08:00', '线下，第二会议室', 1]] },

  { id: 'app-016', name: '乔麦冬', company: '沚岸精工', member: true, track: '智能制造', status: 'accepted', submittedAt: '2026-02-05T10:00:00+08:00', answered: 5, attached: 5, records: [['submitted', '系统', '自动', '2026-02-05T10:00:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-06T09:00:00+08:00', undefined, 1], ['interview_scheduled', '卢明澜', '审核主管', '2026-02-08T14:00:00+08:00', '线下', 1], ['accepted', '卢明澜', '审核主管', '2026-02-10T17:20:00+08:00', '通过面试', 1]] },
  { id: 'app-017', name: '柏青禾', company: '沨澜新能', member: false, track: '绿色能源', status: 'accepted', submittedAt: '2026-02-06T11:33:00+08:00', answered: 4, attached: 5, records: [['submitted', '系统', '自动', '2026-02-06T11:33:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-07T10:10:00+08:00', undefined, 1], ['interview_scheduled', '卢明澜', '审核主管', '2026-02-09T15:00:00+08:00', '线上会议', 1], ['accepted', '卢明澜', '审核主管', '2026-02-11T09:50:00+08:00', undefined, 1]] },
  { id: 'app-018', name: '骆时雨', company: '川原制药', member: true, track: '生物医药', status: 'accepted', submittedAt: '2026-02-07T09:08:00+08:00', answered: 5, attached: 4, records: [['submitted', '系统', '自动', '2026-02-07T09:08:00+08:00', undefined, 1], ['screening_started', '卢明澜', '审核主管', '2026-02-08T11:30:00+08:00', undefined, 1], ['interview_scheduled', '卢明澜', '审核主管', '2026-02-10T16:00:00+08:00', '线下', 1], ['accepted', '卢明澜', '审核主管', '2026-02-12T14:10:00+08:00', undefined, 1]] },
  { id: 'app-019', name: '褚与之', company: '简屿零售', member: false, track: '数字消费', status: 'accepted', submittedAt: '2026-02-08T13:47:00+08:00', answered: 5, attached: 3, records: [['submitted', '系统', '自动', '2026-02-08T13:47:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-09T09:05:00+08:00', undefined, 1], ['interview_scheduled', '程叙白', '招生审核员', '2026-02-10T10:00:00+08:00', '线上会议', 1], ['accepted', '卢明澜', '审核主管', '2026-02-13T09:30:00+08:00', undefined, 1]] },

  { id: 'app-020', name: '宋栖迟', company: '远岫科技', member: true, track: '智能制造', status: 'rejected', submittedAt: '2026-02-10T10:20:00+08:00', answered: 2, attached: 1, records: [['submitted', '系统', '自动', '2026-02-10T10:20:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-11T09:30:00+08:00', undefined, 1], ['rejected', '卢明澜', '审核主管', '2026-02-12T16:40:00+08:00', '材料齐备度不足', 1]] },
  { id: 'app-021', name: '范知遥', company: '归禾食品', member: false, track: '数字消费', status: 'rejected', submittedAt: '2026-02-11T14:02:00+08:00', answered: 3, attached: 2, records: [['submitted', '系统', '自动', '2026-02-11T14:02:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-02-12T10:15:00+08:00', undefined, 1], ['rejected', '卢明澜', '审核主管', '2026-02-14T11:00:00+08:00', '赛道不匹配', 1]] },
  { id: 'app-022', name: '窦砚清', company: '沧澜海运', member: true, track: '跨境服务', status: 'rejected', submittedAt: '2026-02-12T08:36:00+08:00', answered: 2, attached: 3, records: [['submitted', '系统', '自动', '2026-02-12T08:36:00+08:00', undefined, 1], ['screening_started', '卢明澜', '审核主管', '2026-02-13T09:50:00+08:00', undefined, 1], ['rejected', '卢明澜', '审核主管', '2026-02-15T15:25:00+08:00', '本期名额已满', 1]] },

  { id: 'app-023', name: '阮清和', company: '野渡新材', member: false, track: '绿色能源', status: 'withdrawn', submittedAt: '2026-03-01T09:00:00+08:00', answered: 3, attached: 2, records: [['submitted', '系统', '自动', '2026-03-01T09:00:00+08:00', undefined, 1], ['screening_started', '程叙白', '招生审核员', '2026-03-02T09:00:00+08:00', undefined, 1], ['withdrawn', '申请人', '申请人', '2026-03-04T11:20:00+08:00', '项目方向调整', 1]] },
  { id: 'app-024', name: '虞望舒', company: '长风零售', member: true, track: '数字消费', status: 'withdrawn', submittedAt: '2026-03-02T10:10:00+08:00', answered: 4, attached: 1, records: [['submitted', '系统', '自动', '2026-03-02T10:10:00+08:00', undefined, 1], ['withdrawn', '申请人', '申请人', '2026-03-03T15:00:00+08:00', undefined, 1]] },
];

function buildApplication(seed: Seed): Application {
  const answers = QUESTIONS.map((q, i) => ({
    id: `${seed.id}-q${i + 1}`,
    question: q,
    answer: i < seed.answered ? `（虚构回答 ${i + 1}）本企业已围绕该问题完成一轮内部梳理。` : '',
  }));
  const attachments = ATTACHMENT_TEMPLATES.slice(0, seed.attached).map((a, i) => ({
    id: `${seed.id}-f${i + 1}`,
    name: a.name,
    kind: a.kind,
    size_kb: 120 + i * 37,
    uploaded_at: seed.submittedAt,
  }));
  const review_records: ReviewRecord[] = seed.records.map((r, i) => ({
    id: `${seed.id}-r${i + 1}`,
    application_id: seed.id,
    action: r[0] as ReviewRecord['action'],
    operator_name: r[1],
    operator_role: r[2],
    created_at: r[3],
    seq: r[5],
    note: r[4],
  }));
  return {
    id: seed.id,
    cohort_id: 'cohort-2026-spring',
    cohort_name: '2026 春季产业训练营',
    applicant_display_name: seed.name,
    company_short_name: seed.company,
    is_member: seed.member,
    member_company_summary: seed.member
      ? `${seed.company}为在册会员企业，2024 年加入会员空间，主营${seed.track}方向。`
      : null,
    lead_summary: seed.member
      ? null
      : `${seed.company}为非会员线索企业，通过公开活动报名本训练营。`,
    track: seed.track,
    submitted_at: seed.submittedAt,
    material_completeness: computeMaterialCompleteness(answers, attachments),
    status: seed.status,
    answers,
    attachments,
    review_records,
    rejection_reason:
      seed.status === 'rejected' ? '内部原因：材料齐备度不足或赛道不匹配，不对申请人公开。' : null,
    interview_at:
      seed.status === 'interview'
        ? '2026-04-08T14:00:00+08:00'
        : seed.status === 'accepted'
          ? '2026-02-10T15:00:00+08:00'
          : null,
    interview_mode:
      seed.status === 'interview' || seed.status === 'accepted'
        ? seed.id.endsWith('2') || seed.id.endsWith('4')
          ? ('线上会议' as const)
          : ('线下' as const)
        : null,
  };
}

export const APPLICATIONS: Application[] = SEEDS.map(buildApplication);

