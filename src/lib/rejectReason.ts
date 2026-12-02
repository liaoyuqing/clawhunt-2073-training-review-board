import { REJECT_REASON_MAX, REJECT_REASON_MIN } from './constants';

export interface RejectReasonState {
  /** 去除首尾空白后的长度，纯空格视为未填 */
  length: number;
  /** 是否达到可提交下限 */
  filled: boolean;
  /** 是否可提交 */
  canSubmit: boolean;
  /** 提示文案 */
  hint: string;
}

/**
 * 「不录取」内部原因校验（AC2）：
 * 纯空格视为未填；长度不足下限或超过上限时不可提交。
 */
export function evaluateRejectReason(raw: string): RejectReasonState {
  const trimmed = raw.trim();
  const length = trimmed.length;
  const filled = length > 0;
  const inRange = length >= REJECT_REASON_MIN && length <= REJECT_REASON_MAX;
  let hint: string;
  if (!filled) {
    hint = `请填写不录取的内部原因（至少 ${REJECT_REASON_MIN} 字，最多 ${REJECT_REASON_MAX} 字）`;
  } else if (length < REJECT_REASON_MIN) {
    hint = `还需 ${REJECT_REASON_MIN - length} 字，当前 ${length} 字`;
  } else if (length > REJECT_REASON_MAX) {
    hint = `已超出 ${REJECT_REASON_MAX} 字上限 ${length - REJECT_REASON_MAX} 字`;
  } else {
    hint = `已填写 ${length} 字，可以提交`;
  }
  return { length, filled, canSubmit: inRange, hint };
}
