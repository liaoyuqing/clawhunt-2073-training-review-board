import React from 'react';
import { Dialog, DatePicker, Radio, Button, Form } from 'tdesign-react';

export interface InterviewDialogProps {
  visible: boolean;
  applicantName: string;
  onCancel: () => void;
  onConfirm: (interviewAt: string, interviewMode: '线下' | '线上会议') => void;
}

/** 「进入面试」弹窗：填写面试时间与形式（线下 / 线上会议）。 */
export function InterviewDialog({ visible, applicantName, onCancel, onConfirm }: InterviewDialogProps) {
  const [mode, setMode] = React.useState<'线下' | '线上会议'>('线下');
  const [value, setValue] = React.useState<string>('');

  React.useEffect(() => {
    if (!visible) {
      setValue('');
      setMode('线下');
    }
  }, [visible]);

  const ok = value.trim().length > 0;

  return (
    <Dialog
      visible={visible}
      header="进入面试"
      confirmBtn={(
        <Button
          theme="primary"
          disabled={!ok}
          className="interview-confirm-btn"
          onClick={() => {
            if (ok) onConfirm(value, mode);
          }}
        >
          确认
        </Button>
      )}
      cancelBtn={(
        <Button variant="outline" className="interview-cancel-btn" onClick={onCancel}>
          取消
        </Button>
      )}
      onClose={onCancel}
      onCancel={onCancel}
      footer={true}
    >
      <p className="interview-dialog__target">申请单：{applicantName}</p>
      <Form labelAlign="top">
        <Form.FormItem label="面试时间">
          <DatePicker
            data-testid="interview-time"
            value={value}
            enableTimePicker
            format="YYYY-MM-DD HH:mm"
            onChange={(v) => setValue(String(v ?? ''))}
          />
        </Form.FormItem>
        <Form.FormItem label="面试形式">
          <Radio.Group
            value={mode}
            variant="default-filled"
            onChange={(v) => setMode(v as '线下' | '线上会议')}
          >
            <Radio.Button value="线下" data-testid="interview-mode-offline">
              线下
            </Radio.Button>
            <Radio.Button value="线上会议" data-testid="interview-mode-online">
              线上会议
            </Radio.Button>
          </Radio.Group>
        </Form.FormItem>
      </Form>
    </Dialog>
  );
}

export default InterviewDialog;

