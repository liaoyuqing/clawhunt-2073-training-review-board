import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { cardsIn, columnOf, openDetail, renderPage } from '../helpers/renderPage';
import { BOARD_COLUMNS } from '../../src/lib/constants';

/**
 * AC1：看板 5 列均有卡片的截图。
 *
 * 本文件验证截图所呈现的状态：五列全部存在卡片，且每张卡片同时展示
 * 申请人展示名、企业简称、是否会员、赛道、提交时间、材料完整度六项。
 */
describe('AC1 看板 5 列均有卡片', () => {
  it('渲染出 5 个状态列，列顺序与约定一致', async () => {
    await renderPage();
    const columns = screen.getAllByTestId(/^board-column-/);
    expect(columns).toHaveLength(5);
    expect(columns.map((c) => c.getAttribute('data-column-status'))).toEqual(
      BOARD_COLUMNS.map((c) => c.status),
    );
  });

  it('每一列都至少有 2 张卡片（截图里的每列都有卡片）', async () => {
    await renderPage();
    const counts = BOARD_COLUMNS.map((c) => ({
      status: c.status,
      count: cardsIn(c.status).length,
    }));
    for (const row of counts) {
      expect(row.count, `列 ${row.status} 的卡片数`).toBeGreaterThanOrEqual(2);
    }
  });

  it('卡片同时展示六项字段', async () => {
    await renderPage();
    const card = cardsIn('submitted')[0];
    expect(within(card).getByText('沈知远')).toBeInTheDocument();
    expect(within(card).getByText('启原智造')).toBeInTheDocument();
    expect(within(card).getByText('会员企业')).toBeInTheDocument();
    expect(within(card).getByText('智能制造')).toBeInTheDocument();
    expect(within(card).getByText('材料完整度')).toBeInTheDocument();
    expect(within(card).getByText(/\d+%/)).toBeInTheDocument();
    expect(within(card).getByText(/\+08:00/)).toBeInTheDocument();
  });

  it('卡片按 data-field 暴露六项结构化字段，便于截图核对', async () => {
    await renderPage();
    const card = cardsIn('accepted')[0];
    for (const field of [
      'applicant_display_name',
      'company_short_name',
      'is_member',
      'track',
      'submitted_at',
      'material_completeness',
    ]) {
      expect(card.querySelector(`[data-field="${field}"]`), field).not.toBeNull();
    }
  });

  it('withdrawn 不占列，只能通过状态筛选查看', async () => {
    const { user } = await renderPage();
    expect(screen.queryByTestId('board-column-withdrawn')).toBeNull();
    expect(screen.queryByTestId('withdrawn-view')).toBeNull();
    await user.click(screen.getByPlaceholderText('状态筛选'));
    const option = await screen.findByText('已撤回');
    await user.click(option);
    expect(await screen.findByTestId('withdrawn-view')).toBeInTheDocument();
    expect(screen.getAllByTestId(/^withdrawn-item-/)).toHaveLength(2);
  });

  it('列计数与实际卡片数一致', async () => {
    await renderPage();
    for (const c of BOARD_COLUMNS) {
      const count = Number(
        within(columnOf(c.status)).getByTestId(`board-count-${c.status}`).textContent,
      );
      expect(count).toBe(cardsIn(c.status).length);
      expect(count).toBeGreaterThan(0);
    }
  });

  it('点击卡片打开详情侧栏，展示答卷、附件摘要与审核记录', async () => {
    const { user } = await renderPage();
    const panel = await openDetail(user, 'app-011');
    expect(within(panel).getByTestId('answer-list')).toBeInTheDocument();
    expect(within(panel).getByTestId('attachment-list')).toBeInTheDocument();
    expect(within(panel).getByTestId('company-summary')).toBeInTheDocument();
    expect(within(panel).getByTestId('review-timeline')).toBeInTheDocument();
  });
});
