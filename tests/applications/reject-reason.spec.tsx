import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import { renderPage } from '../helpers/renderPage';
import { evaluateRejectReason } from '../../src/lib/rejectReason';
import { REJECT_REASON_MAX, REJECT_REASON_MIN } from '../../src/lib/constants';

/**
 * AC2：不录取时未填原因无法提交。
 *
 * 覆盖：空值禁用、纯空格禁用、4 字仍禁用、5 字解禁、超上限禁用；
 * 弹窗固定展示「原因不会发给申请人」；取消不产生提交；提交后卡片移入已拒绝列。
 */

type User = Awaited<ReturnType<typeof renderPage>>['user'];

async function openRejectDialog(user: User) {
  await user.click(screen.getAllByTestId(/^app-card-/)[0]);
  await screen.findByTestId('detail-panel');
  const wrap = screen.getByTestId('action-reject');
  await user.click(within(wrap).getByRole('button'));
  return screen.findByTestId('reject-confirm');
}

/** 提交按钮的可提交状态由包裹层 data-can-submit 暴露，不依赖组件库内部结构 */
function canSubmit(): boolean {
  return screen.getByTestId('reject-confirm').getAttribute('data-can-submit') === 'true';
}

function reasonInput() {
  return screen.getByPlaceholderText(new RegExp(`${REJECT_REASON_MIN}-${REJECT_REASON_MAX}`));
}

describe('AC2 不录取原因校验（纯函数层）', () => {
  it('空字符串不可提交', () => {
    const state = evaluateRejectReason('');
    expect(state.filled).toBe(false);
    expect(state.canSubmit).toBe(false);
    expect(state.length).toBe(0);
  });

  it('纯空格视为未填', () => {
    const state = evaluateRejectReason('     ');
    expect(state.filled).toBe(false);
    expect(state.canSubmit).toBe(false);
  });

  it('4 字仍不可提交，5 字解禁', () => {
    expect(evaluateRejectReason('材料不足').length).toBe(4);
    expect(evaluateRejectReason('材料不足').canSubmit).toBe(false);
    expect(evaluateRejectReason('材料不足啊').length).toBe(5);
    expect(evaluateRejectReason('材料不足啊').canSubmit).toBe(true);
  });

  it('首尾空白不计入字数', () => {
    expect(evaluateRejectReason('  材料不足  ').length).toBe(4);
    expect(evaluateRejectReason('  材料不足  ').canSubmit).toBe(false);
    expect(evaluateRejectReason('  材料不足啊  ').length).toBe(5);
    expect(evaluateRejectReason('  材料不足啊  ').canSubmit).toBe(true);
  });

  it('恰好上限可提交，超一字即不可提交', () => {
    const exact = '甲'.repeat(REJECT_REASON_MAX);
    expect(evaluateRejectReason(exact).length).toBe(REJECT_REASON_MAX);
    expect(evaluateRejectReason(exact).canSubmit).toBe(true);
    const over = '甲'.repeat(REJECT_REASON_MAX + 1);
    expect(evaluateRejectReason(over).canSubmit).toBe(false);
  });

  it('下限与上限常量符合约定（5–300 字）', () => {
    expect(REJECT_REASON_MIN).toBe(5);
    expect(REJECT_REASON_MAX).toBe(300);
  });
});

describe('AC2 不录取弹窗（组件层）', () => {
  it('打开弹窗时提交按钮不可提交，且固定展示原因不会发给申请人', async () => {
    const { user } = await renderPage();
    await openRejectDialog(user);
    expect(canSubmit()).toBe(false);
    expect(screen.getByText('原因不会发给申请人')).toBeInTheDocument();
  });

  it('输入 4 字仍不可提交，输入第 5 字解禁', async () => {
    const { user } = await renderPage();
    await openRejectDialog(user);
    await user.type(reasonInput(), '材料不足');
    expect(canSubmit()).toBe(false);
    expect(screen.getByTestId('reject-counter')).toHaveTextContent('4 / 5-300 字');
    await user.type(reasonInput(), '啊');
    expect(canSubmit()).toBe(true);
    expect(screen.getByTestId('reject-counter')).toHaveTextContent('5 / 5-300 字');
  });

  it('只输入空格仍不可提交', async () => {
    const { user } = await renderPage();
    await openRejectDialog(user);
    await user.type(reasonInput(), '      ');
    expect(canSubmit()).toBe(false);
    expect(screen.getByTestId('reject-hint')).toHaveTextContent('请填写');
  });

  it('取消不产生提交，卡片仍留在原列', async () => {
    const { user } = await renderPage();
    const before = within(screen.getByTestId('board-column-submitted')).getAllByTestId(/^app-card-/).length;
    await openRejectDialog(user);
    await user.type(reasonInput(), '材料不足啊');
    await user.click(screen.getByRole('button', { name: '取消' }));
    expect(screen.queryByTestId('reject-confirm')).toBeNull();
    const after = within(screen.getByTestId('board-column-submitted')).getAllByTestId(/^app-card-/).length;
    expect(after).toBe(before);
  });

  it('提交成功后申请单从已提交列移入已拒绝列', async () => {
    const { user } = await renderPage();
    const beforeRejected = within(screen.getByTestId('board-column-rejected')).getAllByTestId(/^app-card-/).length;
    const beforeSubmitted = within(screen.getByTestId('board-column-submitted')).getAllByTestId(/^app-card-/).length;
    await openRejectDialog(user);
    await user.type(reasonInput(), '材料齐备度不足，本期不录取');
    expect(canSubmit()).toBe(true);
    await user.click(screen.getByText('确认不录取'));
    await screen.findAllByTestId(/^app-card-/);
    const afterRejected = within(screen.getByTestId('board-column-rejected')).getAllByTestId(/^app-card-/).length;
    const afterSubmitted = within(screen.getByTestId('board-column-submitted')).getAllByTestId(/^app-card-/).length;
    expect(afterRejected).toBe(beforeRejected + 1);
    expect(afterSubmitted).toBe(beforeSubmitted - 1);
  });
});
