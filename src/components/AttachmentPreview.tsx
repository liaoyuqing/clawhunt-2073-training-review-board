import React from 'react';
import { Button, Tag } from 'tdesign-react';
import type { ApplicationAttachment, SignedUrl } from '../types';
import { formatDateTime } from '../lib/format';

export interface AttachmentPreviewProps {
  attachments: ApplicationAttachment[];
  /** 现取签名链接；链接过期时回调上层提示重新获取 */
  onRequestSignedUrl: (attachment: ApplicationAttachment) => Promise<SignedUrl | null>;
}

/**
 * 附件预览与下载（签名链接）。
 * 打开附件前现取签名链接，不把长期地址写进页面。
 */
export function AttachmentPreview({ attachments, onRequestSignedUrl }: AttachmentPreviewProps) {
  const [urls, setUrls] = React.useState<Record<string, SignedUrl>>({});
  const [busy, setBusy] = React.useState<string | null>(null);
  const [expired, setExpired] = React.useState<string | null>(null);

  const open = async (attachment: ApplicationAttachment) => {
    setBusy(attachment.id);
    setExpired(null);
    const signed = await onRequestSignedUrl(attachment);
    setBusy(null);
    if (!signed) {
      setExpired(attachment.id);
      return;
    }
    if (Date.parse(signed.expires_at) <= Date.now()) {
      setExpired(attachment.id);
      return;
    }
    setUrls((prev) => ({ ...prev, [attachment.id]: signed }));
  };

  return (
    <section className="detail-block" data-testid="attachment-list">
      <h3 className="detail-block__title">附件</h3>
      {attachments.length === 0 ? (
        <p className="detail-empty">该申请没有上传附件</p>
      ) : (
        <ul className="attachment-list">
          {attachments.map((attachment) => (
            <li key={attachment.id} className="attachment-item" data-testid="attachment-item">
              <div className="attachment-item__main">
                <span className="attachment-item__name">{attachment.name}</span>
                <Tag variant="light" className="attachment-item__kind">
                  {attachment.kind.toUpperCase()}
                </Tag>
                <span className="attachment-item__meta">
                  {attachment.size_kb} KB · {formatDateTime(attachment.uploaded_at)}
                </span>
              </div>
              <div className="attachment-item__actions">
                {urls[attachment.id] ? (
                  <span className="attachment-item__signed" data-testid="signed-url">
                    签名链接已获取（有效期至 {formatDateTime(urls[attachment.id].expires_at)}）
                  </span>
                ) : null}
                {expired === attachment.id ? (
                  <span className="attachment-item__expired" data-testid="signed-url-expired">
                    签名链接已过期，请重新获取
                  </span>
                ) : null}
                <Button
                  size="small"
                  variant="outline"
                  loading={busy === attachment.id}
                  onClick={() => {
                    void open(attachment);
                  }}
                >
                  预览
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default AttachmentPreview;

