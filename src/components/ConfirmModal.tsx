"use client";

import { buildChatworkMessage } from "@/lib/chatwork";

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading?: boolean;
  data: {
    no: string;
    title: string;
    applicant: string;
    totalAmount: number;
  };
}

export default function ConfirmModal({ open, onClose, onConfirm, loading, data }: ConfirmModalProps) {
  if (!open) return null;

  const message = buildChatworkMessage({
    applicant: data.applicant,
    title: data.title,
    no: data.no,
    url: `${typeof window !== "undefined" ? window.location.origin : ""}/ringi/${data.no}`,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/45" />
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[560px] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5 border-b border-border">
          <h2 className="text-lg font-bold text-text">稟議書を申請しますか？</h2>
          <button onClick={onClose} className="text-text-sub hover:text-text transition-colors">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-7 py-6 space-y-5">
          <p className="text-sm text-text-sub">
            以下の内容で稟議書を申請します。申請後、承認者にChatworkで自動通知されます。
          </p>

          {/* Summary */}
          <div className="bg-bg rounded-lg p-4 space-y-2">
            {[
              ["稟議番号", data.no],
              ["件名", data.title],
              ["起案者", data.applicant],
              ["合計金額", `¥${data.totalAmount.toLocaleString()}`],
            ].map(([label, value]) => (
              <div key={label} className="flex items-center text-[13px]">
                <span className="w-24 text-text-sub font-medium">{label}</span>
                <span className="font-semibold text-text">{value}</span>
              </div>
            ))}
          </div>

          {/* Chatwork Preview */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="bg-chatwork text-white text-[10px] font-bold px-1.5 py-0.5 rounded">CW</span>
              <span className="text-sm font-semibold text-text">Chatwork通知プレビュー</span>
              <span className="bg-success-bg text-success text-[11px] font-medium px-2 py-0.5 rounded">自動送信</span>
            </div>
            <div className="bg-chatwork-bg border border-chatwork/20 rounded-lg p-4">
              <pre className="text-[13px] text-text whitespace-pre-wrap font-sans leading-relaxed">
                {message}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-7 py-5 border-t border-border">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg border border-border text-sm font-medium text-text hover:bg-bg transition-colors"
          >
            キャンセル
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-6 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60"
          >
            {loading ? "送信中..." : "申請して通知する"}
          </button>
        </div>
      </div>
    </div>
  );
}
