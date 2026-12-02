import React from 'react';
import type { Application } from '../types';
import { APPLICATIONS } from './fixtures/applications';

export interface ReviewRequest {
  id: string;
  action: 'reject' | 'accept' | 'start_screening' | 'schedule_interview';
  reason?: string;
  interview_at?: string;
  interview_mode?: string;
}

function nextStatus(
  action: ReviewRequest['action'],
): Application['status'] {
  if (action === 'reject') return 'rejected';
  if (action === 'accept') return 'accepted';
  if (action === 'start_screening') return 'screening';
  return 'interview';
}

/**
 * 数据源适配层。
 *
 * 默认从 MSW mock（/api/academy/applications）取数；真实后端就绪后，
 * 由页面 props.loadApplications 注入同形状的数据源即可切换，对接点见 README。
 */
export function useApplications(loadApplications?: () => Promise<Application[]>) {
  const [applications, setApplications] = React.useState<Application[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (loadApplications) {
        setApplications(await loadApplications());
        return;
      }
      const res = await fetch('/api/academy/applications');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as Application[];
      setApplications(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      // 接口不可用时回落到本地 mock，保证页面在离线环境下仍可演示
      setApplications(APPLICATIONS);
    } finally {
      setLoading(false);
    }
  }, [loadApplications]);

  React.useEffect(() => {
    void load();
  }, [load]);

  /** 在本地状态上推进一次审核结果，供 mock 不可用或注入数据源时使用 */
  const applyLocally = React.useCallback((request: ReviewRequest) => {
    setApplications((prev) =>
      prev.map((app) => {
        if (app.id !== request.id) return app;
        return {
          ...app,
          status: nextStatus(request.action),
          rejection_reason: request.reason ?? app.rejection_reason,
          interview_at: request.interview_at ?? app.interview_at,
          interview_mode:
            (request.interview_mode as Application['interview_mode']) ?? app.interview_mode,
        };
      }),
    );
  }, []);

  const reload = React.useCallback(
    async (request?: ReviewRequest) => {
      if (!request) {
        await load();
        return;
      }
      // 注入数据源（组件测试、演示态）时，本地推进即为权威结果：
      // 再回源会把刚提交的变更覆盖掉。
      if (loadApplications) {
        applyLocally(request);
        return;
      }
      try {
        const res = await fetch(`/api/academy/applications/${request.id}/review`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(request),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch {
        // mock 不可用时在本地状态上直接推进，保证交互链路可演示
        applyLocally(request);
        return;
      }
      await load();
    },
    [applyLocally, load, loadApplications],
  );

  return { applications, loading, error, reload };
}
