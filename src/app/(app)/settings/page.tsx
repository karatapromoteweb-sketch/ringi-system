"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [chatworkToken, setChatworkToken] = useState("");
  const [chatworkRoomId, setChatworkRoomId] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user && user.role !== "admin") {
      router.push("/");
      return;
    }
    fetch("/api/settings")
      .then((r) => r.ok ? r.json() : {})
      .then((data) => {
        setSettings(data);
        setChatworkRoomId(data.chatwork_room_id || "");
      });
  }, [user, router]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);

    if (chatworkToken) {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "chatwork_api_token", value: chatworkToken }),
      });
    }

    await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: "chatwork_room_id", value: chatworkRoomId }),
    });

    setSaving(false);
    setSaved(true);
    setChatworkToken("");
    setTimeout(() => setSaved(false), 3000);
  };

  if (user?.role !== "admin") return null;

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">設定</h1>
        <p className="text-sm text-text-sub mt-1">システム全体の設定を管理する</p>
      </div>

      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3 mb-4">
            <span className="bg-chatwork text-white text-xs font-bold px-2 py-1 rounded">CW</span>
            <h2 className="text-base font-bold text-text">Chatwork連携設定</h2>
          </div>
          <p className="text-sm text-text-sub mb-6">
            稟議書を申請した際に、承認者にChatworkで自動通知します。
            APIトークンはChatworkの管理画面から取得してください。
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-text-sub mb-1.5">APIトークン</label>
              <input
                type="password"
                value={chatworkToken}
                onChange={(e) => setChatworkToken(e.target.value)}
                placeholder={settings.chatwork_api_token ? "設定済み（変更する場合は入力）" : "APIトークンを入力"}
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
              {settings.chatwork_api_token && (
                <p className="text-xs text-success mt-1">現在設定済み: {settings.chatwork_api_token}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-semibold text-text-sub mb-1.5">ルームID</label>
              <input
                type="text"
                value={chatworkRoomId}
                onChange={(e) => setChatworkRoomId(e.target.value)}
                placeholder="通知先のルームIDを入力"
                className="w-full px-4 py-2.5 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
              />
            </div>
          </div>

          <div className="mt-6 p-4 bg-bg rounded-lg">
            <p className="text-xs font-semibold text-text-sub mb-2">通知メッセージテンプレート</p>
            <pre className="text-xs text-text whitespace-pre-wrap font-sans leading-relaxed">
{`申請者：#起案者#
#件名#として稟議書(No.#No.#)を記入しておりますのでご確認の程よろしくお願いいたします。
リンク：#共有URL#`}
            </pre>
          </div>

          <div className="flex items-center gap-3 mt-6">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60"
            >
              {saving ? "保存中..." : "設定を保存"}
            </button>
            {saved && <span className="text-sm text-success font-medium">保存しました</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
