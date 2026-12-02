import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { APPLICATIONS } from '../../src/mocks/fixtures/applications';
import AcademyApplicationsPage from '../../src/pages/academy/applications';

/**
 * 用注入的数据源渲染页面，绕开网络层，专注组件行为。
 * 数据源是异步的，所以渲染后要等到第一张卡片出现再断言。
 */
export async function renderPage() {
  const user = userEvent.setup();
  const utils = render(
    <AcademyApplicationsPage loadApplications={async () => APPLICATIONS} />,
  );
  await screen.findAllByTestId(/^app-card-/);
  return { user, ...utils };
}

export function columnOf(status: string) {
  return screen.getByTestId(`board-column-${status}`);
}

export function cardsIn(status: string) {
  return within(columnOf(status)).queryAllByTestId(/^app-card-/);
}

/** 打开某张卡片的详情侧栏 */
export async function openDetail(user: ReturnType<typeof userEvent.setup>, appId: string) {
  await user.click(screen.getByTestId(`app-card-${appId}`));
  return screen.findByTestId('detail-panel');
}
