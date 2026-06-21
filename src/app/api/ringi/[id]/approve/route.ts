import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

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
    await prisma.ringi.update({ where: { id }, data: { status: "rejected" } });
  } else {
    const pendingCount = await prisma.approval.count({
      where: { ringiId: id, status: "pending" },
    });
    if (pendingCount === 0) {
      await prisma.ringi.update({ where: { id }, data: { status: "approved" } });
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
