/**
 * 材料完整度：系统计算口径，只读展示，页面不提供任何人工打分入口。
 * 口径 = 答卷已答比例 * 50 + 附件齐备比例 * 50，四舍五入到整数。
 */
export function computeMaterialCompleteness(
  answers: { answer: string }[],
  attachments: { size_kb: number }[],
): number {
  const answerPart = answers.length
    ? (answers.filter((a) => a.answer.trim().length > 0).length / answers.length) * 50
    : 0;
  const attachPart = attachments.length
    ? (attachments.filter((a) => a.size_kb > 0).length / attachments.length) * 50
    : 0;
  return Math.round(answerPart + attachPart);
}
