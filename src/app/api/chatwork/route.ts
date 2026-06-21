import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendChatworkMessage, buildChatworkMessage } from "@/lib/chatwork";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { applicant, title, no, url } = body;

  if (!applicant || !title || !no) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const message = buildChatworkMessage({ applicant, title, no, url: url || "" });

  const apiTokenSetting = await prisma.setting.findUnique({ where: { key: "chatwork_api_token" } });
  const roomIdSetting = await prisma.setting.findUnique({ where: { key: "chatwork_room_id" } });

  const apiToken = apiTokenSetting?.value;
  const roomId = roomIdSetting?.value;

  if (!apiToken || !roomId) {
    return NextResponse.json({
      success: true,
      message,
      note: "Chatwork設定が未完了です。設定画面からAPIトークンとルームIDを設定してください。",
    });
  }

  const result = await sendChatworkMessage(roomId, apiToken, message);
  return NextResponse.json(result);
}
