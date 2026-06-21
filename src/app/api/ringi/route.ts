import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const applicant = searchParams.get("applicant");
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};
  if (status && status !== "all") where.status = status;
  if (applicant) where.applicantId = applicant;
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { no: { contains: search } },
    ];
  }

  const ringis = await prisma.ringi.findMany({
    where,
    include: {
      applicant: { select: { id: true, name: true, department: true } },
      items: true,
      approvals: { include: { approver: { select: { id: true, name: true } } }, orderBy: { order: "asc" } },
      _count: { select: { attachments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(ringis);
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { title, purpose, supplier, supplierUrl, items, approverIds } = body;

  const lastRingi = await prisma.ringi.findFirst({ orderBy: { no: "desc" } });
  const nextNo = String(Number(lastRingi?.no || "0") + 1).padStart(4, "0");

  let totalPurchase = 0;
  let totalBilling = 0;
  for (const item of items) {
    totalPurchase += (item.unitPrice || 0) * (item.quantity || 1);
    totalBilling += (item.billingAmount || 0) * (item.quantity || 1);
  }
  const grossMargin = totalBilling > 0 ? ((totalBilling - totalPurchase) / totalBilling) * 100 : 0;

  const ringi = await prisma.ringi.create({
    data: {
      no: nextNo,
      title,
      purpose: purpose || "",
      supplier: supplier || "",
      supplierUrl: supplierUrl || "",
      status: "pending",
      totalAmount: totalBilling,
      purchaseAmount: totalPurchase,
      billingAmount: totalBilling,
      grossMargin: Math.round(grossMargin * 10) / 10,
      applicantId: user.id,
      items: {
        create: items.map((item: { name: string; quantity: number; unitPrice: number; billingAmount: number }) => {
          const purchase = (item.unitPrice || 0) * (item.quantity || 1);
          const billing = (item.billingAmount || 0) * (item.quantity || 1);
          const margin = billing > 0 ? ((billing - purchase) / billing) * 100 : 0;
          return {
            name: item.name,
            quantity: item.quantity || 1,
            unitPrice: item.unitPrice || 0,
            billingAmount: item.billingAmount || 0,
            grossMargin: Math.round(margin * 10) / 10,
          };
        }),
      },
      approvals: {
        create: (approverIds || []).map((id: string, i: number) => ({
          approverId: id,
          order: i + 1,
        })),
      },
    },
    include: {
      applicant: { select: { id: true, name: true, department: true } },
      items: true,
      approvals: { include: { approver: { select: { id: true, name: true } } } },
    },
  });

  return NextResponse.json(ringi, { status: 201 });
}
