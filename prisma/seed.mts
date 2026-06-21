import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, "dev.db");
const adapter = new PrismaLibSql({ url: `file:${dbPath}` });
const prisma = new PrismaClient({ adapter });

async function main() {
  const hash = await bcrypt.hash("password123", 10);

  const yamada = await prisma.user.upsert({
    where: { email: "yamada@example.com" },
    update: {},
    create: { name: "山田 太郎", email: "yamada@example.com", password: hash, department: "営業部", role: "user" },
  });
  const sato = await prisma.user.upsert({
    where: { email: "sato@example.com" },
    update: {},
    create: { name: "佐藤 花子", email: "sato@example.com", password: hash, department: "総務部", role: "approver" },
  });
  const suzuki = await prisma.user.upsert({
    where: { email: "suzuki@example.com" },
    update: {},
    create: { name: "鈴木 一郎", email: "suzuki@example.com", password: hash, department: "開発部", role: "user" },
  });
  const tanaka = await prisma.user.upsert({
    where: { email: "tanaka@example.com" },
    update: {},
    create: { name: "田中 美咲", email: "tanaka@example.com", password: hash, department: "マーケティング部", role: "user" },
  });
  const takahashi = await prisma.user.upsert({
    where: { email: "takahashi@example.com" },
    update: {},
    create: { name: "高橋 健太", email: "takahashi@example.com", password: hash, department: "経理部", role: "admin" },
  });

  const ringi1 = await prisma.ringi.create({
    data: {
      no: "0128", title: "オフィス用モニター購入", purpose: "営業チームのモニターが老朽化しているため、新規に4台購入したい。デュアルモニター環境の構築により業務効率の向上が見込まれる。",
      status: "pending", totalAmount: 45800, purchaseAmount: 32000, billingAmount: 45800, grossMargin: 30.1,
      applicantId: yamada.id,
      items: { create: [{ name: "Dell 27インチモニター", quantity: 4, unitPrice: 8000, billingAmount: 11450, grossMargin: 30.1 }] },
      attachments: { create: [{ filename: "見積書_Dell.pdf", filepath: "/uploads/見積書_Dell.pdf", filesize: 245000 }] },
      approvals: { create: [
        { approverId: sato.id, order: 1 },
        { approverId: takahashi.id, order: 2 },
      ]},
    },
  });

  await prisma.ringi.create({
    data: {
      no: "0127", title: "社員研修 外部セミナー参加費", purpose: "新入社員向けのビジネスマナー研修として、外部セミナーへの参加を申請する。",
      status: "approved", totalAmount: 120000, purchaseAmount: 100000, billingAmount: 120000, grossMargin: 16.7,
      applicantId: sato.id,
      items: { create: [{ name: "ビジネスマナー研修セミナー", quantity: 3, unitPrice: 33333, billingAmount: 40000, grossMargin: 16.7 }] },
      approvals: { create: [{ approverId: takahashi.id, order: 1, status: "approved", comment: "承認します。研修内容は適切です。" }] },
    },
  });

  await prisma.ringi.create({
    data: {
      no: "0126", title: "開発用ノートPC購入", purpose: "新規プロジェクト開始に伴い、開発者向けの高性能ノートPCが必要。",
      status: "approved", totalAmount: 280000, purchaseAmount: 210000, billingAmount: 280000, grossMargin: 25.0,
      applicantId: suzuki.id,
      items: { create: [{ name: "MacBook Pro 14インチ M3", quantity: 2, unitPrice: 105000, billingAmount: 140000, grossMargin: 25.0 }] },
      attachments: { create: [
        { filename: "見積書_Apple.pdf", filepath: "/uploads/見積書_Apple.pdf", filesize: 312000 },
        { filename: "スペック比較表.xlsx", filepath: "/uploads/スペック比較表.xlsx", filesize: 45000 },
      ]},
      approvals: { create: [
        { approverId: sato.id, order: 1, status: "approved" },
        { approverId: takahashi.id, order: 2, status: "approved" },
      ]},
    },
  });

  await prisma.ringi.create({
    data: {
      no: "0125", title: "マーケティングツール年間契約", purpose: "マーケティングオートメーションツールの年間ライセンス契約。",
      status: "rejected", totalAmount: 360000, purchaseAmount: 300000, billingAmount: 360000, grossMargin: 16.7,
      applicantId: tanaka.id,
      items: { create: [{ name: "HubSpot Marketing Hub", quantity: 1, unitPrice: 300000, billingAmount: 360000, grossMargin: 16.7 }] },
      approvals: { create: [{ approverId: takahashi.id, order: 1, status: "rejected", comment: "予算超過のため却下。次年度に再検討してください。" }] },
    },
  });

  await prisma.ringi.create({
    data: {
      no: "0124", title: "オフィス家具更新", purpose: "執務スペースのデスク・チェアが老朽化しており、社員の健康面を考慮して更新したい。",
      status: "pending", totalAmount: 185000, purchaseAmount: 148000, billingAmount: 185000, grossMargin: 20.0,
      applicantId: sato.id,
      items: { create: [
        { name: "エルゴノミクスチェア", quantity: 5, unitPrice: 25000, billingAmount: 31000, grossMargin: 19.4 },
        { name: "昇降デスク", quantity: 2, unitPrice: 11500, billingAmount: 15000, grossMargin: 23.3 },
      ]},
      approvals: { create: [{ approverId: takahashi.id, order: 1 }] },
    },
  });

  await prisma.ringi.create({
    data: {
      no: "0123", title: "クラウドサーバー増設", purpose: "サービス利用者増加に伴うインフラ増強のため、AWSインスタンスを追加する。",
      status: "approved", totalAmount: 96000, purchaseAmount: 80000, billingAmount: 96000, grossMargin: 16.7,
      applicantId: suzuki.id,
      items: { create: [{ name: "AWS EC2 r6g.xlarge (月額)", quantity: 12, unitPrice: 6667, billingAmount: 8000, grossMargin: 16.7 }] },
      approvals: { create: [{ approverId: sato.id, order: 1, status: "approved" }] },
    },
  });

  await prisma.setting.upsert({ where: { key: "chatwork_api_token" }, update: {}, create: { key: "chatwork_api_token", value: "" } });
  await prisma.setting.upsert({ where: { key: "chatwork_room_id" }, update: {}, create: { key: "chatwork_room_id", value: "" } });

  console.log("Seed complete!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
