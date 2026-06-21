import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { sendChatworkMessage } from "@/lib/chatwork";

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const ringi = await prisma.ringi.findUnique({
    where: { id },
    select: { status: true, applicantId: true, title: true, no: true },
  });

  if (!ringi) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (ringi.status !== "rejected") {
    return NextResponse.json({ error: "却下された稟議書のみ再申請できます" }, { status: 400 });
  }

  if (ringi.applicantId !== user.id && user.role !== "admin") {
    return NextResponse.json({ error: "起案者または管理者のみ再申請できます" }, { status: 403 });
  }

  await prisma.ringi.update({
    where: { id },
    data: { status: "pending" },
  });

  await prisma.approval.updateMany({
    where: { ringiId: id },
    data: { status: "pending", comment: "" },
  });

  const settings = await prisma.setting.findMany();
  const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]));
  const roomId = settingsMap.chatwork_room_id;
  const apiToken = settingsMap.chatwork_api_token;
  if (roomId && apiToken) {
    const message = `${ringi.title}(${ringi.no})の稟議書が再申請されました。\nご確認の程よろしくお願いいたします。`;
    await sendChatworkMessage(roomId, apiToken, message);
  }

  const updated = await prisma.ringi.findUnique({
    where: { id },
    include: {
      applicant: { select: { id: true, name: true, department: true } },
      approvals: { include: { approver: { select: { id: true, name: true } } }, orderBy: { order: "asc" } },
    },
  });

  return NextResponse.json(updated);
}
