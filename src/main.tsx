import React from 'react';
import ReactDOM from 'react-dom/client';
import 'tdesign-react/es/style/index.css';
import AcademyApplicationsPage from './pages/academy/applications';
import { loadLocalApplications } from './mocks/localSource';
import './styles.css';

const container = document.getElementById('root');

/**
 * 开发态启用 MSW 浏览器 worker，页面直接吃 mock 接口；
 * 构建产物没有 worker 时，数据源会自动回落到同一份内置 mock 数据。
 */
async function bootstrap() {
  if (import.meta.env.DEV) {
    const { worker } = await import('./mocks/browser');
    await worker.start({ onUnhandledRequest: 'bypass', quiet: true });
  }
  if (!container) return;
  // 开发态走 MSW 接口；构建产物没有 mock 服务，直接用内置数据源渲染同一份数据
  const loadApplications = import.meta.env.DEV ? undefined : loadLocalApplications;
  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <AcademyApplicationsPage loadApplications={loadApplications} />
    </React.StrictMode>,
  );
}

void bootstrap();
