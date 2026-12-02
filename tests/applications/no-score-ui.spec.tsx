import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { openDetail, renderPage } from '../helpers/renderPage';
import { findScoreControls, listEditableControls, SCORE_SEMANTIC_PATTERN } from '../../src/lib/scoreGuard';

/**
 * AC4：页面中不存在评分或排名输入控件。
 *
 * 正向：真实页面（看板 + 表格 + 详情侧栏 + 不录取弹窗）扫描全部可编辑控件，
 *       断言评分/排名语义命中数为 0，且不存在 type=number 的评分输入。
 * 反向：把故意违规的「评分」「排名」「星级」「打分」控件塞进 DOM，同一套断言必须变红，
 *       证明守卫不是空转。
 */

describe('AC4 正向：页面不含评分或排名输入控件', () => {
  it('看板视图下扫描全部可编辑控件，评分语义命中数为 0', async () => {
    await renderPage();
    const controls = listEditableControls(document);
    expect(controls.length).toBeGreaterThan(0);
    const hits = findScoreControls(document);
    expect(hits, `命中：${JSON.stringify(hits)}`).toHaveLength(0);
  });

  it('页面不存在任何 type=number 输入（评分常用载体），且所有输入都不含评分语义', async () => {
    await renderPage();
    const numbers = Array.from(document.querySelectorAll('input[type="number"]'));
    expect(numbers, '页面不应出现数值打分类输入').toHaveLength(0);
    for (const el of Array.from(document.querySelectorAll('input, textarea, select'))) {
      const text = [
        el.getAttribute('aria-label'),
        el.getAttribute('placeholder'),
        el.getAttribute('name'),
        el.getAttribute('title'),
        el.getAttribute('id'),
      ]
        .filter(Boolean)
        .join(' ');
      expect(text).not.toMatch(SCORE_SEMANTIC_PATTERN);
    }
  });

  it('筛选区的材料完整度数字输入语义是完整度，不命中评分词表', async () => {
    await renderPage();
    expect(screen.getByText('材料完整度下限')).toBeInTheDocument();
    const input = screen.getByPlaceholderText('完整度');
    expect(input.getAttribute('placeholder')).not.toMatch(SCORE_SEMANTIC_PATTERN);
    expect(findScoreControls(document)).toHaveLength(0);
  });

  it('打开详情侧栏后仍无评分控件，完整度只读展示', async () => {
    const { user } = await renderPage();
    const panel = await openDetail(user, 'app-006');
    expect(within(panel).getByText('材料完整度')).toBeInTheDocument();
    const completeness = panel.querySelector('[data-field="material_completeness"]');
    expect(completeness).not.toBeNull();
    expect(completeness?.tagName.toLowerCase()).not.toBe('input');
    expect(findScoreControls(document)).toHaveLength(0);
  });

  it('不录取弹窗打开后仍无评分控件', async () => {
    const { user } = await renderPage();
    await openDetail(user, 'app-001');
    const rejectWrap = screen.getByTestId('action-reject');
    await user.click(within(rejectWrap).getByRole('button'));
    await screen.findByText('原因不会发给申请人');
    expect(findScoreControls(document)).toHaveLength(0);
    expect(screen.getByTestId('reject-counter')).toBeInTheDocument();
  });

  it('表格视图下仍无评分控件', async () => {
    const { user } = await renderPage();
    await user.click(screen.getByText('表格视图'));
    expect(await screen.findByTestId('table-view')).toBeInTheDocument();
    expect(findScoreControls(document)).toHaveLength(0);
  });
});

describe('AC4 反向：故意违规控件必须被守卫抓红', () => {
  function BadWidget({ kind }: { kind: 'score-input' | 'rank-select' | 'star-input' | 'score-label' }) {
    if (kind === 'score-input') {
      return <input type='number' aria-label='评分' />;
    }
    if (kind === 'rank-select') {
      return (
        <select aria-label='排名'>
          <option value='1'>1</option>
        </select>
      );
    }
    if (kind === 'star-input') {
      return <input type='text' placeholder='星级评分' />;
    }
    return <textarea aria-label='打分备注' />;
  }

  it('type=number 的评分输入会被命中', () => {
    render(<BadWidget kind='score-input' />);
    const hits = findScoreControls(document);
    expect(hits).toHaveLength(1);
    expect(hits[0].keyword).toBe('评分');
    expect(hits[0].locator).toBe('input[type="number"]');
  });

  it('排名下拉会被命中', () => {
    render(<BadWidget kind='rank-select' />);
    const hits = findScoreControls(document);
    expect(hits).toHaveLength(1);
    expect(hits[0].keyword).toBe('排名');
    expect(hits[0].locator).toBe('select');
  });

  it('星级文本输入会被命中', () => {
    render(<BadWidget kind='star-input' />);
    const hits = findScoreControls(document);
    expect(hits).toHaveLength(1);
    expect(hits[0].keyword).toBe('星级');
  });

  it('打分备注文本域会被命中', () => {
    render(<BadWidget kind='score-label' />);
    const hits = findScoreControls(document);
    expect(hits).toHaveLength(1);
    expect(hits[0].keyword).toBe('打分');
  });

  it('在真实页面里插入评分控件后，正向断言确实变红，移除后恢复', async () => {
    await renderPage();
    expect(findScoreControls(document)).toHaveLength(0);
    const injected = document.createElement('input');
    injected.setAttribute('type', 'number');
    injected.setAttribute('aria-label', '综合评分');
    document.body.appendChild(injected);
    const hits = findScoreControls(document);
    expect(hits).toHaveLength(1);
    expect(hits[0].keyword).toBe('评分');
    injected.remove();
    expect(findScoreControls(document)).toHaveLength(0);
  });

  it('多个违规控件全部被列出，命中数与控件数一致', () => {
    render(
      <div>
        <input type='number' aria-label='评分' />
        <input type='number' aria-label='排名' />
        <select aria-label='星级'>
          <option value='1'>1</option>
        </select>
        <textarea aria-label='打分' />
      </div>,
    );
    const hits = findScoreControls(document);
    expect(hits).toHaveLength(4);
    expect(hits.map((h) => h.keyword)).toEqual(['评分', '排名', '星级', '打分']);
  });

  it('只读文本提到评分不算控件', () => {
    render(<p>本页不提供评分与排名</p>);
    expect(findScoreControls(document)).toHaveLength(0);
  });
});
