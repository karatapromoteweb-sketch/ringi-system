import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const ringiId = formData.get("ringiId") as string | null;

  if (!file) {
    return NextResponse.json({ error: "No file provided" }, { status: 400 });
  }

  const uploadDir = path.resolve(process.cwd(), "public/uploads");
  await mkdir(uploadDir, { recursive: true });

  const timestamp = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._　-鿿豈-﫿-]/g, "_");
  const filename = `${timestamp}_${safeName}`;
  const filepath = path.join(uploadDir, filename);

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(filepath, buffer);

  if (ringiId) {
    await prisma.attachment.create({
      data: {
        filename: file.name,
        filepath: `/uploads/${filename}`,
        filesize: file.size,
        ringiId,
      },
    });
  }

  return NextResponse.json({
    filename: file.name,
    filepath: `/uploads/${filename}`,
    filesize: file.size,
  });
}
