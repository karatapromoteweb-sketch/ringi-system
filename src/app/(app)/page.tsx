"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import StatusBadge from "@/components/StatusBadge";
import { RingiStatus } from "@/types/ringi";

interface RingiRow {
  id: string;
  no: string;
  title: string;
  status: RingiStatus;
  totalAmount: number;
  grossMargin: number;
  createdAt: string;
  applicant: { id: string; name: string; department: string };
}

interface UserOption {
  id: string;
  name: string;
}

const statusFilters: { value: RingiStatus | "all"; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "pending", label: "承認待ち" },
  { value: "approved", label: "承認済み" },
  { value: "rejected", label: "却下" },
];

export default function Dashboard() {
  const [ringis, setRingis] = useState<RingiRow[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [statusFilter, setStatusFilter] = useState<RingiStatus | "all">("all");
  const [applicantFilter, setApplicantFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/ringi").then((r) => r.json()).then(setRingis);
    fetch("/api/users").then((r) => r.json()).then(setUsers);
  }, []);

  const monthOptions = useMemo(() => {
    const months = new Set<string>();
    ringis.forEach((r) => {
      const d = new Date(r.createdAt);
      months.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    });
    return Array.from(months).sort().reverse();
  }, [ringis]);

  const filtered = useMemo(() => {
    return ringis.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (applicantFilter && r.applicant.id !== applicantFilter) return false;
      if (monthFilter) {
        const d = new Date(r.createdAt);
        const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
        if (ym !== monthFilter) return false;
      }
      if (search && !r.title.includes(search) && !r.no.includes(search)) return false;
      return true;
    });
  }, [ringis, statusFilter, applicantFilter, monthFilter, search]);

  const stats = useMemo(() => ({
    total: ringis.length,
    pending: ringis.filter((r) => r.status === "pending").length,
    approved: ringis.filter((r) => r.status === "approved").length,
    rejected: ringis.filter((r) => r.status === "rejected").length,
  }), [ringis]);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text">ダッシュボード</h1>
          <p className="text-sm text-text-sub mt-1">稟議書の一覧と管理</p>
        </div>
        <Link
          href="/ringi/new"
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors"
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          新規作成
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "合計", value: stats.total, color: "text-primary" },
          { label: "承認待ち", value: stats.pending, color: "text-warning" },
          { label: "承認済み", value: stats.approved, color: "text-success" },
          { label: "却下", value: stats.rejected, color: "text-danger" },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
            <p className="text-sm text-text-sub">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-4 p-4 border-b border-border">
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-sub" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
            <input
              type="text"
              placeholder="件名・番号で検索..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          <select
            value={applicantFilter}
            onChange={(e) => setApplicantFilter(e.target.value)}
            className="px-4 py-2 border border-border rounded-lg text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            <option value="">起案者: すべて</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="px-4 py-2 border border-border rounded-lg text-sm text-text focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          >
            <option value="">申請月: すべて</option>
            {monthOptions.map((m) => {
              const [y, mo] = m.split("-");
              return <option key={m} value={m}>{y}年{parseInt(mo)}月</option>;
            })}
          </select>
          <div className="flex gap-1">
            {statusFilters.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  statusFilter === f.value
                    ? "bg-primary text-white"
                    : "text-text-sub hover:bg-bg"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["No.", "件名", "起案者", "部署", "金額", "粗利率", "ステータス", "申請日"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-text-sub uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-border last:border-0 hover:bg-bg/50 transition-colors">
                  <td className="px-5 py-4 text-sm font-mono text-text-sub">{r.no}</td>
                  <td className="px-5 py-4">
                    <Link href={`/ringi/${r.id}`} className="text-sm font-medium text-primary hover:underline">
                      {r.title}
                    </Link>
                  </td>
                  <td className="px-5 py-4 text-sm text-text">{r.applicant.name}</td>
                  <td className="px-5 py-4 text-sm text-text-sub">{r.applicant.department}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-text">¥{r.totalAmount.toLocaleString()}</td>
                  <td className="px-5 py-4 text-sm font-semibold text-primary">{r.grossMargin.toFixed(1)}%</td>
                  <td className="px-5 py-4"><StatusBadge status={r.status} /></td>
                  <td className="px-5 py-4 text-sm text-text-sub">{new Date(r.createdAt).toLocaleDateString("ja-JP")}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-sm text-text-sub">
                    該当する稟議書がありません
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
