import { http, HttpResponse } from 'msw';
import { APPLICATIONS } from '../fixtures/applications';

/**
 * 训练营申请接口桩。
 * 真实后端（S2-WB 工作台前端框架 / 学院 v1）尚未提供时，页面用这套 mock 数据驱动。
 * 对接点见 README「接口对接点」一节。
 */
let store = APPLICATIONS.map((a) => ({ ...a }));

export function resetMockStore(): void {
  store = APPLICATIONS.map((a) => ({ ...a }));
}

export function getMockStore() {
  return store;
}

export const applicationsHandlers = [
  http.get('/api/academy/cohorts', () => HttpResponse.json([
    { id: 'cohort-2026-spring', name: '2026 春季产业训练营', period: '2026-03 至 2026-06' },
    { id: 'cohort-2026-autumn', name: '2026 秋季产业训练营', period: '2026-09 至 2026-12' },
  ])),

  http.get('/api/academy/applications', () => HttpResponse.json(store)),

  http.post('/api/academy/applications/:id/review', async ({ params, request }) => {
    const id = String(params.id);
    const body = (await request.json()) as {
      action: string;
      reason?: string;
      interview_at?: string;
      interview_mode?: string;
      operator?: string;
    };
    const target = store.find((a) => a.id === id);
    if (!target) return HttpResponse.json({ message: 'not found' }, { status: 404 });
    if (body.action === 'reject' && !body.reason) {
      return HttpResponse.json({ message: 'reason required' }, { status: 400 });
    }
    const now = new Date().toISOString();
    const operator = body.operator ?? '当前审核员';
    if (body.action === 'reject') {
      target.status = 'rejected';
      target.rejection_reason = body.reason ?? null;
    } else if (body.action === 'accept') {
      target.status = 'accepted';
    } else if (body.action === 'start_screening') {
      target.status = 'screening';
    } else if (body.action === 'schedule_interview') {
      target.status = 'interview';
      target.interview_at = body.interview_at ?? null;
      target.interview_mode = (body.interview_mode as '线下' | '线上会议') ?? null;
    }
    target.review_records = [
      ...target.review_records,
      {
        id: `${id}-r-${target.review_records.length + 1}`,
        application_id: id,
        action:
          body.action === 'reject'
            ? 'rejected'
            : body.action === 'accept'
              ? 'accepted'
              : body.action === 'start_screening'
                ? 'screening_started'
                : 'interview_scheduled',
        operator_name: operator,
        operator_role: '招生审核员',
        created_at: now,
        seq: target.review_records.length + 1,
        note: body.reason,
      },
    ];
    return HttpResponse.json(target);
  }),

  http.get('/api/academy/applications/:id/attachments/:attachmentId/signed-url', ({ params }) =>
    HttpResponse.json({
      url: `https://files.example-mock.invalid/academy/${params.id}/${params.attachmentId}`,
      expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    }),
  ),
];

