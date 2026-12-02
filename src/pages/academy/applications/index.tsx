import React from 'react';
import { Select, Table, Tabs, Tag, InputNumber, Button, Checkbox, Space } from 'tdesign-react';
import type { Application, ApplicationStatus, Track } from '../../../types';
import { ALL_STATUSES, BOARD_COLUMNS, STATUS_LABEL, TRACKS } from '../../../lib/constants';
import { formatDateTime } from '../../../lib/format';
import { ApplicationCard } from '../../../components/ApplicationCard';
import { ApplicationDetailPanel } from '../../../components/ApplicationDetailPanel';
import { RejectDialog } from '../../../components/RejectDialog';
import { InterviewDialog } from '../../../components/InterviewDialog';
import { COHORTS } from '../../../mocks/fixtures/applications';
import { useApplications } from '../../../mocks/useApplications';

type ViewMode = 'board' | 'table';

const TABLE_COLUMNS = [
  { colKey: 'applicant_display_name', title: '申请人', width: 120 },
  { colKey: 'company_short_name', title: '企业简称', width: 140 },
  {
    colKey: 'is_member',
    title: '是否会员',
    width: 100,
    cell: ({ row }: { row: Application }) => (
      <Tag variant='light' theme={row.is_member ? 'success' : 'default'}>
        {row.is_member ? '会员企业' : '非会员'}
      </Tag>
    ),
  },
  { colKey: 'track', title: '赛道', width: 120 },
  {
    colKey: 'status',
    title: '状态',
    width: 100,
    cell: ({ row }: { row: Application }) => STATUS_LABEL[row.status],
  },
  {
    colKey: 'submitted_at',
    title: '提交时间',
    width: 180,
    cell: ({ row }: { row: Application }) => formatDateTime(row.submitted_at),
  },
  { colKey: 'material_completeness', title: '材料完整度', width: 110 },
];

export interface AcademyApplicationsPageProps {
  /** 注入数据源，便于测试与真实接口对接 */
  loadApplications?: () => Promise<Application[]>;
}

/**
 * 工作台 · 训练营申请审核看板页（/academy/applications）。
 *
 * 结构：顶部课期选择 + 视图切换 + 筛选区；主体为看板（5 列）或表格视图。
 * 按方案约定初筛只看材料完整度与赛道匹配，页面不提供任何打分与排名控件。
 */
export default function AcademyApplicationsPage({ loadApplications }: AcademyApplicationsPageProps) {
  const { applications, loading, error, reload } = useApplications(loadApplications);
  const [cohortId, setCohortId] = React.useState(COHORTS[0].id);
  const [viewMode, setViewMode] = React.useState<ViewMode>('board');
  const [statusFilter, setStatusFilter] = React.useState<ApplicationStatus[]>([]);
  const [trackFilter, setTrackFilter] = React.useState<Track[]>([]);
  const [memberOnly, setMemberOnly] = React.useState(false);
  const [minCompleteness, setMinCompleteness] = React.useState<number | null>(null);
  const [active, setActive] = React.useState<Application | null>(null);
  const [rejectTarget, setRejectTarget] = React.useState<Application | null>(null);
  const [interviewTarget, setInterviewTarget] = React.useState<Application | null>(null);

  const cohort = COHORTS.find((c) => c.id === cohortId) ?? COHORTS[0];

  const filtered = React.useMemo(() => {
    return applications.filter((app) => {
      if (app.cohort_id !== cohortId) return false;
      if (statusFilter.length > 0 && !statusFilter.includes(app.status)) return false;
      if (trackFilter.length > 0 && !trackFilter.includes(app.track)) return false;
      if (memberOnly && !app.is_member) return false;
      if (minCompleteness !== null && app.material_completeness < minCompleteness) return false;
      return true;
    });
  }, [applications, cohortId, statusFilter, trackFilter, memberOnly, minCompleteness]);

  const boardColumns = React.useMemo(
    () =>
      BOARD_COLUMNS.map((column) => ({
        ...column,
        items: filtered.filter((app) => app.status === column.status),
      })),
    [filtered],
  );

  const withdrawnVisible = statusFilter.includes('withdrawn');
  const withdrawnItems = withdrawnVisible ? filtered.filter((a) => a.status === 'withdrawn') : [];

  const openDetail = (app: Application) => {
    setActive(app);
  };

  const handleReject = async (reason: string) => {
    if (!rejectTarget) return;
    await reload({ id: rejectTarget.id, action: 'reject', reason });
    setRejectTarget(null);
    setActive(null);
  };

  const handleScheduleInterview = async (interviewAt: string, interviewMode: '线下' | '线上会议') => {
    if (!interviewTarget) return;
    await reload({
      id: interviewTarget.id,
      action: 'schedule_interview',
      interview_at: interviewAt,
      interview_mode: interviewMode,
    });
    setInterviewTarget(null);
    setActive(null);
  };

  const handleAccept = async (app: Application) => {
    await reload({ id: app.id, action: 'accept' });
    setActive(null);
  };

  const handleStartScreening = async (app: Application) => {
    await reload({ id: app.id, action: 'start_screening' });
    setActive(null);
  };

  return (
    <main className='academy-page' data-testid='academy-page'>
      <header className='academy-page__header'>
        <div className='academy-page__title-block'>
          <h1 className='academy-page__title'>训练营申请审核</h1>
          <p className='academy-page__subtitle'>课期：{cohort.name}（{cohort.period}）</p>
        </div>
        <Space className='academy-page__toolbar'>
          <span data-testid='cohort-select' className='toolbar-item'>
            <Select
              value={cohortId}
              options={COHORTS.map((c) => ({ value: c.id, label: c.name }))}
              onChange={(v) => setCohortId(String(v))}
            />
          </span>
          <Tabs value={viewMode} onChange={(v) => setViewMode(v as ViewMode)}>
            <Tabs.TabPanel value='board' label='看板视图' />
            <Tabs.TabPanel value='table' label='表格视图' />
          </Tabs>
        </Space>
      </header>

      <section className='filter-bar' data-testid='filter-bar'>
        <Space size='medium' align='center'>
          <span data-testid='filter-status' className='filter-item'>
            <Select
              multiple
              clearable
              placeholder='状态筛选'
              value={statusFilter}
              options={ALL_STATUSES.map((s) => ({ value: s, label: STATUS_LABEL[s] }))}
              onChange={(v) => setStatusFilter((v as ApplicationStatus[]) ?? [])}
            />
          </span>
          <span data-testid='filter-track' className='filter-item'>
            <Select
              multiple
              clearable
              placeholder='赛道筛选'
              value={trackFilter}
              options={TRACKS.map((t) => ({ value: t, label: t }))}
              onChange={(v) => setTrackFilter((v as Track[]) ?? [])}
            />
          </span>
          <span data-testid='filter-member-only' className='filter-item'>
            <Checkbox checked={memberOnly} onChange={(v) => setMemberOnly(Boolean(v))}>
              仅看会员企业
            </Checkbox>
          </span>
          <span className='filter-bar__completeness-label'>材料完整度下限</span>
          <span data-testid='filter-min-completeness' className='filter-item'>
            <InputNumber
              value={minCompleteness ?? undefined}
              min={0}
              max={100}
              step={10}
              placeholder='完整度'
              onChange={(v) => setMinCompleteness(v === null || v === undefined ? null : Number(v))}
            />
          </span>
          <Button
            variant='outline'
            onClick={() => {
              setStatusFilter([]);
              setTrackFilter([]);
              setMemberOnly(false);
              setMinCompleteness(null);
            }}
          >
            重置筛选
          </Button>
        </Space>
      </section>

      {loading ? <p className='academy-page__loading'>加载中…</p> : null}
      {error && applications.length === 0 ? (
        <p className='academy-page__error' data-testid='load-error'>
          申请数据加载失败：{error}
        </p>
      ) : null}

      {viewMode === 'board' ? (
        <section className='board' data-testid='board'>
          {boardColumns.map((column) => (
            <div
              key={column.status}
              className='board-column'
              data-testid={`board-column-${column.status}`}
              data-column-status={column.status}
            >
              <div className='board-column__header'>
                <span className='board-column__title'>{column.label}</span>
                <span className='board-column__count' data-testid={`board-count-${column.status}`}>
                  {column.items.length}
                </span>
              </div>
              <div className='board-column__body'>
                {column.items.length === 0 ? (
                  <p className='board-column__empty' data-testid={`board-empty-${column.status}`}>
                    该状态暂无申请单
                  </p>
                ) : (
                  column.items.map((app) => (
                    <ApplicationCard key={app.id} application={app} onOpen={openDetail} />
                  ))
                )}
              </div>
            </div>
          ))}
        </section>
      ) : (
        <section className='table-view' data-testid='table-view'>
          <Table rowKey='id' data={filtered} columns={TABLE_COLUMNS} />
        </section>
      )}

      {withdrawnVisible ? (
        <section className='withdrawn-view' data-testid='withdrawn-view'>
          <h2 className='withdrawn-view__title'>已撤回（筛选中查看）</h2>
          {withdrawnItems.length === 0 ? (
            <p className='withdrawn-view__empty'>没有符合条件的撤回申请单</p>
          ) : (
            <ul className='withdrawn-list'>
              {withdrawnItems.map((app) => (
                <li key={app.id} data-testid={`withdrawn-item-${app.id}`}>
                  {app.applicant_display_name} · {app.company_short_name} · {app.track} · {formatDateTime(app.submitted_at)}
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : null}

      <ApplicationDetailPanel
        application={active}
        onClose={() => setActive(null)}
        onStartScreening={(app) => {
          void handleStartScreening(app);
        }}
        onScheduleInterview={(app) => setInterviewTarget(app)}
        onAccept={(app) => {
          void handleAccept(app);
        }}
        onReject={(app) => setRejectTarget(app)}
        onRequestSignedUrl={async (app, attachment) => {
          try {
            const res = await fetch(
              `/api/academy/applications/${app.id}/attachments/${attachment.id}/signed-url`,
            );
            if (!res.ok) return null;
            return (await res.json()) as { url: string; expires_at: string };
          } catch {
            return null;
          }
        }}
      />

      {rejectTarget ? (
        <RejectDialog
          visible
          applicantName={rejectTarget.applicant_display_name}
          onCancel={() => setRejectTarget(null)}
          onConfirm={(reason) => {
            void handleReject(reason);
          }}
        />
      ) : null}

      {interviewTarget ? (
        <InterviewDialog
          visible
          applicantName={interviewTarget.applicant_display_name}
          onCancel={() => setInterviewTarget(null)}
          onConfirm={(at, mode) => {
            void handleScheduleInterview(at, mode);
          }}
        />
      ) : null}
    </main>
  );
}
