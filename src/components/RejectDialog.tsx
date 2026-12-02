import React from 'react';
import { Dialog, Input, Button, Alert } from 'tdesign-react';
import { REJECT_REASON_MAX, REJECT_REASON_MIN, REJECT_REASON_NOTICE } from '../lib/constants';
import { evaluateRejectReason } from '../lib/rejectReason';

export interface RejectDialogProps {
  visible: boolean;
  applicantName: string;
  onCancel: () => void;
  onConfirm: (reason: string) => void;
}

/**
 * 「不录取」弹窗（AC2）。
 * 内部原因必填：未填（纯空格视为未填）或不足 5 字时提交按钮 disabled。
 * 弹窗内固定展示「原因不会发给申请人」。
 */
export function RejectDialog({ visible, applicantName, onCancel, onConfirm }: RejectDialogProps) {
  const [value, setValue] = React.useState('');
  const state = evaluateRejectReason(value);

  React.useEffect(() => {
    if (!visible) setValue('');
  }, [visible]);

  const handleClose = () => {
    setValue('');
    onCancel();
  };

  return (
    <Dialog
      visible={visible}
      destroyOnClose
      header="不录取"
      confirmBtn={(
        <span
          data-testid="reject-confirm"
          data-can-submit={String(state.canSubmit)}
          className="reject-confirm-wrap"
        >
          <Button
            theme="danger"
            disabled={!state.canSubmit}
            className="reject-confirm-btn"
            onClick={() => {
              if (state.canSubmit) onConfirm(value.trim());
            }}
          >
            确认不录取
          </Button>
        </span>
      )}
      cancelBtn={(
        <Button
          variant="outline"
          className="reject-cancel-btn"
          onClick={handleClose}
        >
          取消
        </Button>
      )}
      onClose={handleClose}
      onCancel={handleClose}
      footer={true}
    >
      <p className="reject-dialog__target">
        申请单：{applicantName}
      </p>
      <Alert
        theme="info"
        message={REJECT_REASON_NOTICE}
        className="reject-dialog__notice"
        data-testid="reject-notice"
      />
      <div className="reject-dialog__field">
        <label className="reject-dialog__label" htmlFor="reject-reason-input">
          内部原因（必填）
        </label>
        <Input
          value={value}
          placeholder={`请填写 ${REJECT_REASON_MIN}-${REJECT_REASON_MAX} 字内部原因`}
          maxlength={REJECT_REASON_MAX + 20}
          onChange={(v) => setValue(v)}
        />
        <div className="reject-dialog__counter" data-testid="reject-counter">
          {state.length} / {REJECT_REASON_MIN}-{REJECT_REASON_MAX} 字
        </div>
        <div
          className={state.canSubmit ? 'reject-dialog__hint' : 'reject-dialog__hint reject-dialog__hint--error'}
          data-testid="reject-hint"
        >
          {state.hint}
        </div>
      </div>
    </Dialog>
  );
}

export default RejectDialog;

