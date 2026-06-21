export function buildChatworkMessage(params: {
  applicant: string;
  title: string;
  no: string;
  url: string;
}): string {
  return `申請者：${params.applicant}\n${params.title}として稟議書(No.${params.no})を記入しておりますのでご確認の程よろしくお願いいたします。\nリンク：${params.url}`;
}

export async function sendChatworkMessage(
  roomId: string,
  apiToken: string,
  message: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    const res = await fetch(
      `https://api.chatwork.com/v2/rooms/${roomId}/messages`,
      {
        method: "POST",
        headers: {
          "X-ChatWorkToken": apiToken,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: `body=${encodeURIComponent(message)}`,
      }
    );

    if (!res.ok) {
      const text = await res.text();
      return { success: false, error: `Chatwork API error: ${res.status} ${text}` };
    }

    const data = await res.json();
    return { success: true, messageId: String(data.message_id) };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}
