/**
 * AC4：页面中不存在评分或排名输入控件。
 *
 * 判定口径（组件级断言与反向用例共用同一份实现，避免测试与实现各写一套）：
 * 1) 任何可编辑控件（input / textarea / select / contenteditable）都不是评分控件；
 * 2) 控件的 aria-label、placeholder、name、title、id、data-testid 文本里若出现
 *    评分语义词（分数/评分/打分/score/rating/rank/排名/星级/star），判定为评分或排名控件；
 * 3) 「材料完整度」这类由系统计算的只读指标不算评分控件；
 * 4) 筛选区的数字输入属于完整度筛选，不在评分语义词表内，不误报。
 */
export const SCORE_SEMANTIC_PATTERN =
  /分数|评分|打分|得分|排名|排行|星级|星等|score|scoring|rating|rank|ranking|star/i;

export interface ScoreControlHit {
  /** 命中控件的可读标签 */
  label: string;
  /** 命中的语义词 */
  keyword: string;
  /** 控件在文档中的位置描述 */
  locator: string;
}

const EDITABLE_SELECTOR =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"]';

function attributeText(el: Element): string {
  const attrs = ['aria-label', 'placeholder', 'name', 'title', 'id', 'data-testid', 'value'];
  return attrs
    .map((a) => el.getAttribute(a) ?? '')
    .join(' ');
}

/**
 * 扫描文档中的可编辑控件，返回所有带评分/排名语义的控件。
 * 返回空数组即表示页面不存在评分或排名输入控件。
 */
export function findScoreControls(root: ParentNode = document): ScoreControlHit[] {
  const nodes = Array.from(root.querySelectorAll(EDITABLE_SELECTOR));
  const hits: ScoreControlHit[] = [];
  for (const el of nodes) {
    const text = attributeText(el);
    const m = text.match(SCORE_SEMANTIC_PATTERN);
    if (!m) continue;
    hits.push({
      label: text.trim() || (el.textContent ?? '').trim(),
      keyword: m[0],
      locator: el.tagName.toLowerCase() + (el.getAttribute('type') ? `[type="${el.getAttribute('type')}"]` : ''),
    });
  }
  return hits;
}

/** 读取页面上所有可编辑控件的类型，供断言与反向用例使用 */
export function listEditableControls(root: ParentNode = document): string[] {
  return Array.from(root.querySelectorAll(EDITABLE_SELECTOR)).map((el) => {
    const tag = el.tagName.toLowerCase();
    const type = el.getAttribute('type');
    const label = (el.getAttribute('aria-label') ?? el.getAttribute('placeholder') ?? '').trim();
    return `${tag}${type ? `[${type}]` : ''}${label ? `(${label})` : ''}`;
  });
}
