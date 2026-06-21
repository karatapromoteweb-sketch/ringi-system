"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { useAuth } from "@/components/AuthProvider";
import { RingiStatus } from "@/types/ringi";

interface RingiDetail {
  id: string;
  no: string;
  title: string;
  purpose: string;
  supplier: string;
  supplierUrl: string;
  status: RingiStatus;
  totalAmount: number;
  purchaseAmount: number;
  billingAmount: number;
  grossMargin: number;
  createdAt: string;
  updatedAt: string;
  applicant: { id: string; name: string; email: string; department: string };
  items: { id: string; name: string; quantity: number; unitPrice: number; billingAmount: number; grossMargin: number }[];
  attachments: { id: string; filename: string; filepath: string; filesize: number }[];
  approvals: { id: string; status: string; comment: string; order: number; approver: { id: string; name: string; department: string } }[];
}

export default function RingiDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const [ringi, setRingi] = useState<RingiDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [approveComment, setApproveComment] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetch(`/api/ringi/${id}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => { setRingi(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const handleApproval = async (action: "approved" | "rejected") => {
    setProcessing(true);
    const res = await fetch(`/api/ringi/${id}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, comment: approveComment }),
    });
    if (res.ok) {
      const updated = await res.json();
      setRingi((prev) => prev ? { ...prev, status: updated.status, approvals: updated.approvals } : prev);
      setApproveComment("");
    }
    setProcessing(false);
  };

  if (loading) return <div className="p-8 text-center text-text-sub">読み込み中...</div>;
  if (!ringi) {
    return (
      <div className="p-8 text-center">
        <p className="text-text-sub">稟議書が見つかりません</p>
        <Link href="/" className="text-primary hover:underline mt-4 inline-block">ダッシュボードに戻る</Link>
      </div>
    );
  }

  const canApprove = ringi.status === "pending" &&
    ringi.approvals.some((a) => a.approver.id === user?.id && a.status === "pending");

  const canResubmit = ringi.status === "rejected" && (ringi.applicant.id === user?.id || user?.role === "admin");

  const handleResubmit = async () => {
    if (!confirm("この稟議書を再申請しますか？承認フローがリセットされます。")) return;
    setProcessing(true);
    const res = await fetch(`/api/ringi/${id}/resubmit`, { method: "POST" });
    if (res.ok) {
      const updated = await res.json();
      setRingi((prev) => prev ? { ...prev, status: updated.status, approvals: updated.approvals } : prev);
    }
    setProcessing(false);
  };

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="text-text-sub hover:text-text transition-colors">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-text">{ringi.title}</h1>
            <StatusBadge status={ringi.status} />
          </div>
          <p className="text-sm text-text-sub mt-1">稟議番号: {ringi.no}</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <h2 className="text-base font-bold text-text mb-4">基本情報</h2>
          <div className="grid grid-cols-2 gap-4">
            {[
              ["起案者", ringi.applicant.name],
              ["部署", ringi.applicant.department],
              ["申請日", new Date(ringi.createdAt).toLocaleDateString("ja-JP")],
              ["更新日", new Date(ringi.updatedAt).toLocaleDateString("ja-JP")],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-text-sub mb-1">{label}</p>
                <p className="text-sm font-medium text-text">{value}</p>
              </div>
            ))}
            {ringi.supplier && (
              <div>
                <p className="text-xs text-text-sub mb-1">購入先</p>
                <p className="text-sm font-medium text-text">{ringi.supplier}</p>
              </div>
            )}
            {ringi.supplierUrl && (
              <div>
                <p className="text-xs text-text-sub mb-1">URL</p>
                <a href={ringi.supplierUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline break-all">
                  {ringi.supplierUrl}
                </a>
              </div>
            )}
          </div>
        </div>

        {ringi.purpose && (
          <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            <h2 className="text-base font-bold text-text mb-4">申請理由</h2>
            <p className="text-sm text-text leading-relaxed">{ringi.purpose}</p>
          </div>
        )}

        <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <h2 className="text-base font-bold text-text mb-4">購入品目</h2>
          <table className="w-full mb-6">
            <thead>
              <tr className="border-b border-border">
                {["品名", "数量", "単価", "請求金額", "粗利率"].map((h) => (
                  <th key={h} className="text-left px-4 py-2 text-xs font-semibold text-text-sub">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ringi.items.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-3 text-sm text-text">{item.name}</td>
                  <td className="px-4 py-3 text-sm text-text">{item.quantity}</td>
                  <td className="px-4 py-3 text-sm text-text">¥{item.unitPrice.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-text">¥{item.billingAmount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-primary">{item.grossMargin.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-border pt-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-text-sub">購入価格合計</span>
              <span className="text-sm font-semibold text-text">¥{ringi.purchaseAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-text-sub">請求金額合計</span>
              <span className="text-sm font-semibold text-text">¥{ringi.billingAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-border">
              <span className="text-sm font-bold text-text">粗利率</span>
              <span className="text-lg font-bold text-primary">{ringi.grossMargin.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {ringi.attachments.length > 0 && (
          <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            <h2 className="text-base font-bold text-text mb-4">添付ファイル</h2>
            <div className="space-y-2">
              {ringi.attachments.map((file) => (
                <a key={file.id} href={file.filepath} target="_blank" className="flex items-center gap-3 p-3 bg-bg rounded-lg hover:bg-primary-light transition-colors">
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="text-text-sub">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.112 2.13" />
                  </svg>
                  <span className="text-sm text-text">{file.filename}</span>
                  <span className="text-xs text-text-sub ml-auto">{(file.filesize / 1024).toFixed(0)} KB</span>
                </a>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <h2 className="text-base font-bold text-text mb-4">承認フロー</h2>
          <div className="space-y-3">
            {ringi.approvals.map((a) => (
              <div key={a.id} className="flex items-center gap-3 p-3 bg-bg rounded-lg">
                <div className="w-8 h-8 rounded-full bg-primary-light flex items-center justify-center text-primary text-xs font-bold">
                  {a.approver.name[0]}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-text">{a.approver.name}</p>
                  {a.comment && <p className="text-xs text-text-sub mt-0.5">{a.comment}</p>}
                </div>
                <StatusBadge status={a.status as RingiStatus} />
              </div>
            ))}
          </div>
        </div>

        {canResubmit && (
          <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border-2 border-warning/30">
            <h2 className="text-base font-bold text-text mb-2">この稟議書は却下されました</h2>
            <p className="text-sm text-text-sub mb-4">内容を確認の上、再申請することができます。再申請すると承認フローがリセットされます。</p>
            <button
              onClick={handleResubmit}
              disabled={processing}
              className="px-6 py-2.5 bg-warning text-white rounded-lg text-sm font-semibold hover:bg-warning/90 transition-colors disabled:opacity-60"
            >
              {processing ? "処理中..." : "再申請する"}
            </button>
          </div>
        )}

        {canApprove && (
          <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border-2 border-primary/20">
            <h2 className="text-base font-bold text-text mb-4">承認・却下</h2>
            <textarea
              value={approveComment}
              onChange={(e) => setApproveComment(e.target.value)}
              placeholder="コメント（任意）"
              rows={3}
              className="w-full px-4 py-2.5 border border-border rounded-lg text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
            />
            <div className="flex gap-3">
              <button
                onClick={() => handleApproval("rejected")}
                disabled={processing}
                className="px-6 py-2.5 border border-danger text-danger rounded-lg text-sm font-medium hover:bg-danger-bg transition-colors disabled:opacity-60"
              >
                却下する
              </button>
              <button
                onClick={() => handleApproval("approved")}
                disabled={processing}
                className="px-6 py-2.5 bg-success text-white rounded-lg text-sm font-semibold hover:bg-success/90 transition-colors disabled:opacity-60"
              >
                承認する
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
