"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import ConfirmModal from "@/components/ConfirmModal";

interface FormItem {
  name: string;
  quantity: number;
  unitPrice: number;
  billingAmount: number;
}

interface UserOption {
  id: string;
  name: string;
  department: string;
  role: string;
}

function calcMargin(purchase: number, billing: number): number {
  if (billing <= 0) return 0;
  return ((billing - purchase) / billing) * 100;
}

export default function NewRingi() {
  const { user } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [title, setTitle] = useState("");
  const [purpose, setPurpose] = useState("");
  const [supplier, setSupplier] = useState("");
  const [supplierUrl, setSupplierUrl] = useState("");
  const [items, setItems] = useState<FormItem[]>([
    { name: "", quantity: 1, unitPrice: 0, billingAmount: 0 },
  ]);
  const [approverIds, setApproverIds] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    fetch("/api/users").then((r) => r.json()).then(setUsers);
  }, []);

  const approvers = users.filter((u) => u.role === "approver" || u.role === "admin");

  const updateItem = (index: number, field: keyof FormItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { name: "", quantity: 1, unitPrice: 0, billingAmount: 0 }]);
  };

  const removeItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const totalPurchase = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalBilling = items.reduce((sum, item) => sum + item.billingAmount * item.quantity, 0);
  const totalMargin = calcMargin(totalPurchase, totalBilling);

  const handleSubmit = () => {
    if (!title) return;
    setShowModal(true);
  };

  const handleConfirm = async () => {
    setSubmitting(true);

    const res = await fetch("/api/ringi", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, purpose, supplier, supplierUrl, items, approverIds }),
    });

    if (res.ok) {
      const ringi = await res.json();

      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("ringiId", ringi.id);
        await fetch("/api/upload", { method: "POST", body: formData });
      }

      await fetch("/api/chatwork", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          applicant: user?.name,
          title,
          no: ringi.no,
          url: `${window.location.origin}/ringi/${ringi.id}`,
        }),
      });

      setSubmitting(false);
      setShowModal(false);
      setSubmitted(true);
    } else {
      setSubmitting(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  if (submitted) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-success-bg flex items-center justify-center mx-auto">
            <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="text-success">
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-text">稟議書を申請しました</h2>
          <p className="text-sm text-text-sub">Chatworkで承認者に通知を送信しました</p>
          <Link href="/" className="inline-block mt-4 px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90">
            ダッシュボードに戻る
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/" className="text-text-sub hover:text-text transition-colors">
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-text">新規稟議書作成</h1>
          <p className="text-sm text-text-sub mt-1">稟議書を作成して申請する</p>
        </div>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <h2 className="text-base font-bold text-text mb-4">基本情報</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-text-sub mb-1.5">起案者</label>
              <input
                type="text"
                value={user?.name || ""}
                readOnly
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm bg-bg text-text-sub"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-sub mb-1.5">件名 *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="稟議書の件名を入力"
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-sub mb-1.5">申請理由</label>
              <textarea
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                rows={3}
                placeholder="申請の目的・理由を記入してください"
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-text-sub mb-1.5">購入先</label>
                <input
                  type="text"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  placeholder="購入先の会社名・店舗名"
                  className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-text-sub mb-1.5">URL</label>
                <input
                  type="url"
                  value={supplierUrl}
                  onChange={(e) => setSupplierUrl(e.target.value)}
                  placeholder="https://"
                  className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-sub mb-1.5">承認者</label>
              <div className="space-y-2">
                {approvers.map((a) => (
                  <label key={a.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={approverIds.includes(a.id)}
                      onChange={(e) => {
                        if (e.target.checked) setApproverIds((prev) => [...prev, a.id]);
                        else setApproverIds((prev) => prev.filter((id) => id !== a.id));
                      }}
                      className="rounded border-border text-primary focus:ring-primary/20"
                    />
                    <span className="text-text">{a.name}</span>
                    <span className="text-text-sub text-xs">({a.department})</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <h2 className="text-base font-bold text-text mb-4">購入品目</h2>
          <div className="space-y-4">
            {items.map((item, i) => (
              <div key={i} className="p-4 bg-bg rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-text-sub">品目 {i + 1}</span>
                  {items.length > 1 && (
                    <button onClick={() => removeItem(i)} className="text-danger text-xs hover:underline">削除</button>
                  )}
                </div>
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) => updateItem(i, "name", e.target.value)}
                  placeholder="品名"
                  className="w-full px-4 py-2 border border-border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-text-sub mb-1">数量</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(i, "quantity", parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-text-sub mb-1">購入単価</label>
                    <input
                      type="number"
                      min="0"
                      value={item.unitPrice || ""}
                      onChange={(e) => updateItem(i, "unitPrice", parseInt(e.target.value) || 0)}
                      placeholder="¥0"
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-text-sub mb-1">請求金額</label>
                    <input
                      type="number"
                      min="0"
                      value={item.billingAmount || ""}
                      onChange={(e) => updateItem(i, "billingAmount", parseInt(e.target.value) || 0)}
                      placeholder="¥0"
                      className="w-full px-3 py-2 border border-border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                  </div>
                </div>
                {item.billingAmount > 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-text-sub">粗利率:</span>
                    <span className="font-bold text-primary">
                      {calcMargin(item.unitPrice * item.quantity, item.billingAmount * item.quantity).toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>
            ))}
            <button
              onClick={addItem}
              className="w-full py-2.5 border-2 border-dashed border-border rounded-lg text-sm text-text-sub font-medium hover:border-primary hover:text-primary transition-colors"
            >
              + 品目を追加
            </button>
          </div>

          <div className="mt-6 pt-4 border-t border-border space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-text-sub">購入価格合計</span>
              <span className="font-semibold text-text">¥{totalPurchase.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-text-sub">請求金額合計</span>
              <span className="font-semibold text-text">¥{totalBilling.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-border">
              <span className="text-sm font-bold text-text">粗利率</span>
              <span className="text-xl font-bold text-primary">{totalMargin.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <h2 className="text-base font-bold text-text mb-4">添付ファイル</h2>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            onChange={handleFileChange}
            className="hidden"
          />
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
          >
            <svg width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" className="mx-auto text-text-sub mb-2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
            </svg>
            <p className="text-sm text-text-sub">クリックしてファイルを選択</p>
          </div>
          {files.length > 0 && (
            <div className="mt-3 space-y-2">
              {files.map((f, i) => (
                <div key={i} className="flex items-center gap-3 p-2 bg-bg rounded-lg">
                  <span className="text-sm text-text flex-1">{f.name}</span>
                  <span className="text-xs text-text-sub">{(f.size / 1024).toFixed(0)} KB</span>
                  <button onClick={() => setFiles((prev) => prev.filter((_, j) => j !== i))} className="text-danger text-xs">削除</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-chatwork-bg border border-chatwork/20 rounded-xl p-4 flex items-center gap-3">
          <span className="bg-chatwork text-white text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0">CW</span>
          <p className="text-sm text-text">申請時にChatworkで承認者に自動通知されます</p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href="/"
            className="px-6 py-2.5 border border-border rounded-lg text-sm font-medium text-text hover:bg-bg transition-colors"
          >
            キャンセル
          </Link>
          <button
            onClick={handleSubmit}
            disabled={!title}
            className="px-8 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            申請する
          </button>
        </div>
      </div>

      <ConfirmModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirm}
        loading={submitting}
        data={{
          no: "自動採番",
          title: title || "（未入力）",
          applicant: user?.name || "（未選択）",
          totalAmount: totalBilling,
        }}
      />
    </div>
  );
}
