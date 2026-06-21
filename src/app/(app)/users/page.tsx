"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

interface UserRow {
  id: string;
  name: string;
  email: string;
  department: string;
  role: string;
}

const roleLabels: Record<string, string> = {
  admin: "管理者",
  approver: "承認者",
  user: "起案者",
};

const roleOptions = [
  { value: "user", label: "起案者" },
  { value: "approver", label: "承認者" },
  { value: "admin", label: "管理者" },
];

export default function UsersPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", department: "", role: "", password: "" });
  const [showNew, setShowNew] = useState(false);
  const [newForm, setNewForm] = useState({ name: "", email: "", department: "", role: "user", password: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user && user.role !== "admin") {
      router.push("/");
      return;
    }
    fetchUsers();
  }, [user, router]);

  const fetchUsers = () => {
    fetch("/api/users").then((r) => r.json()).then(setUsers);
  };

  const showMessage = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  };

  const startEdit = (u: UserRow) => {
    setEditingId(u.id);
    setEditForm({ name: u.name, email: u.email, department: u.department, role: u.role, password: "" });
    setShowNew(false);
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async () => {
    if (!editingId) return;
    setSaving(true);
    const body: Record<string, string> = {
      name: editForm.name,
      email: editForm.email,
      department: editForm.department,
      role: editForm.role,
    };
    if (editForm.password) body.password = editForm.password;

    const res = await fetch(`/api/users/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);

    if (res.ok) {
      setEditingId(null);
      fetchUsers();
      showMessage("ユーザーを更新しました");
    } else {
      const err = await res.json();
      showMessage(err.error || "更新に失敗しました");
    }
  };

  const deleteUser = async (id: string, name: string) => {
    if (!confirm(`${name} を削除してよろしいですか？`)) return;
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchUsers();
      showMessage("ユーザーを削除しました");
    } else {
      const err = await res.json();
      showMessage(err.error || "削除に失敗しました");
    }
  };

  const createUser = async () => {
    if (!newForm.name || !newForm.email || !newForm.password) return;
    setSaving(true);
    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newForm),
    });
    setSaving(false);

    if (res.ok) {
      setShowNew(false);
      setNewForm({ name: "", email: "", department: "", role: "user", password: "" });
      fetchUsers();
      showMessage("ユーザーを作成しました");
    } else {
      const err = await res.json();
      showMessage(err.error || "作成に失敗しました");
    }
  };

  if (user?.role !== "admin") return null;

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text">ユーザー管理</h1>
          <p className="text-sm text-text-sub mt-1">承認者・起案者の追加・編集・削除</p>
        </div>
        <button
          onClick={() => { setShowNew(true); setEditingId(null); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors"
        >
          <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          ユーザー追加
        </button>
      </div>

      {message && (
        <div className="mb-4 px-4 py-3 bg-primary-light text-primary text-sm font-medium rounded-lg">
          {message}
        </div>
      )}

      {showNew && (
        <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)] mb-6">
          <h2 className="text-base font-bold text-text mb-4">新規ユーザー作成</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-sub mb-1.5">名前 *</label>
              <input
                type="text"
                value={newForm.name}
                onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                placeholder="山田 太郎"
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-sub mb-1.5">メールアドレス *</label>
              <input
                type="email"
                value={newForm.email}
                onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                placeholder="yamada@example.com"
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-sub mb-1.5">部署</label>
              <input
                type="text"
                value={newForm.department}
                onChange={(e) => setNewForm({ ...newForm, department: e.target.value })}
                placeholder="営業部"
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-sub mb-1.5">役割</label>
              <select
                value={newForm.role}
                onChange={(e) => setNewForm({ ...newForm, role: e.target.value })}
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              >
                {roleOptions.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-text-sub mb-1.5">パスワード *</label>
              <input
                type="password"
                value={newForm.password}
                onChange={(e) => setNewForm({ ...newForm, password: e.target.value })}
                placeholder="パスワードを入力"
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>
          <div className="flex items-center gap-3 mt-4">
            <button
              onClick={createUser}
              disabled={saving || !newForm.name || !newForm.email || !newForm.password}
              className="px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-40"
            >
              {saving ? "作成中..." : "作成"}
            </button>
            <button
              onClick={() => setShowNew(false)}
              className="px-6 py-2.5 border border-border rounded-lg text-sm font-medium text-text hover:bg-bg transition-colors"
            >
              キャンセル
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                {["名前", "メールアドレス", "部署", "役割", "操作"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-text-sub uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                editingId === u.id ? (
                  <tr key={u.id} className="border-b border-border bg-primary-light/30">
                    <td className="px-5 py-3">
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className="w-full px-3 py-1.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </td>
                    <td className="px-5 py-3">
                      <input
                        type="email"
                        value={editForm.email}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                        className="w-full px-3 py-1.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </td>
                    <td className="px-5 py-3">
                      <input
                        type="text"
                        value={editForm.department}
                        onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}
                        className="w-full px-3 py-1.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      />
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={editForm.role}
                        onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                        className="w-full px-3 py-1.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                      >
                        {roleOptions.map((r) => (
                          <option key={r.value} value={r.value}>{r.label}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={saveEdit}
                          disabled={saving}
                          className="px-3 py-1.5 bg-primary text-white text-xs font-semibold rounded-lg hover:bg-primary/90 disabled:opacity-60"
                        >
                          保存
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="px-3 py-1.5 border border-border text-xs font-medium text-text rounded-lg hover:bg-bg"
                        >
                          取消
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={u.id} className="border-b border-border last:border-0 hover:bg-bg/50 transition-colors">
                    <td className="px-5 py-4 text-sm font-medium text-text">{u.name}</td>
                    <td className="px-5 py-4 text-sm text-text-sub">{u.email}</td>
                    <td className="px-5 py-4 text-sm text-text-sub">{u.department}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${
                        u.role === "admin"
                          ? "bg-primary-light text-primary"
                          : u.role === "approver"
                          ? "bg-warning/10 text-warning"
                          : "bg-bg text-text-sub"
                      }`}>
                        {roleLabels[u.role] || u.role}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(u)}
                          className="px-3 py-1.5 border border-border text-xs font-medium text-text rounded-lg hover:bg-bg transition-colors"
                        >
                          編集
                        </button>
                        {u.id !== user?.id && (
                          <button
                            onClick={() => deleteUser(u.id, u.name)}
                            className="px-3 py-1.5 border border-danger/30 text-xs font-medium text-danger rounded-lg hover:bg-danger/5 transition-colors"
                          >
                            削除
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm text-text-sub">
                    ユーザーが登録されていません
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
