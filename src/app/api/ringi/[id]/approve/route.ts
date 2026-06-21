import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { sendChatworkMessage } from "@/lib/chatwork";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { action, comment } = await req.json();

  if (action !== "approved" && action !== "rejected") {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const approval = await prisma.approval.findFirst({
    where: { ringiId: id, approverId: user.id, status: "pending" },
  });

  if (!approval) {
    return NextResponse.json({ error: "承認権限がないか、既に処理済みです" }, { status: 403 });
  }

  await prisma.approval.update({
    where: { id: approval.id },
    data: { status: action, comment: comment || "" },
  });

  if (action === "rejected") {
    const rejectedRingi = await prisma.ringi.update({
      where: { id },
      data: { status: "rejected" },
      select: { title: true, no: true },
    });

    const settingsRej = await prisma.setting.findMany();
    const settingsMapRej = Object.fromEntries(settingsRej.map((s) => [s.key, s.value]));
    const roomIdRej = settingsMapRej.chatwork_room_id;
    const apiTokenRej = settingsMapRej.chatwork_api_token;
    if (roomIdRej && apiTokenRej) {
      const message = `${rejectedRingi.title}(${rejectedRingi.no})の稟議書が却下されました。\n却下理由：${comment || "（なし）"}`;
      await sendChatworkMessage(roomIdRej, apiTokenRej, message);
    }
  } else {
    const pendingCount = await prisma.approval.count({
      where: { ringiId: id, status: "pending" },
    });
    if (pendingCount === 0) {
      const approvedRingi = await prisma.ringi.update({
        where: { id },
        data: { status: "approved" },
        select: { title: true, no: true },
      });

      const settings = await prisma.setting.findMany();
      const settingsMap = Object.fromEntries(settings.map((s) => [s.key, s.value]));
      const roomId = settingsMap.chatwork_room_id;
      const apiToken = settingsMap.chatwork_api_token;
      if (roomId && apiToken) {
        const message = `${approvedRingi.title}(${approvedRingi.no})の稟議書が承認されました。\nご確認ください。`;
        await sendChatworkMessage(roomId, apiToken, message);
      }
    }
  }

  const updatedRingi = await prisma.ringi.findUnique({
    where: { id },
    include: {
      applicant: { select: { id: true, name: true, department: true } },
      approvals: { include: { approver: { select: { id: true, name: true } } }, orderBy: { order: "asc" } },
    },
  });

  return NextResponse.json(updatedRingi);
}
