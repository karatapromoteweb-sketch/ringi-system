import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const ringi = await prisma.ringi.findUnique({
    where: { id },
    include: {
      applicant: { select: { id: true, name: true, email: true, department: true } },
      items: true,
      attachments: true,
      approvals: {
        include: { approver: { select: { id: true, name: true, department: true } } },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!ringi) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(ringi);
}
