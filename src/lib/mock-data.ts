import { Ringi, User } from "@/types/ringi";

export const users: User[] = [
  { id: "1", name: "山田 太郎", department: "営業部", email: "yamada@example.com" },
  { id: "2", name: "佐藤 花子", department: "総務部", email: "sato@example.com" },
  { id: "3", name: "鈴木 一郎", department: "開発部", email: "suzuki@example.com" },
  { id: "4", name: "田中 美咲", department: "マーケティング部", email: "tanaka@example.com" },
  { id: "5", name: "高橋 健太", department: "経理部", email: "takahashi@example.com" },
];

export const ringiList: Ringi[] = [
  {
    id: "1", no: "0128", title: "オフィス用モニター購入",
    applicant: "山田 太郎", department: "営業部", status: "pending",
    createdAt: "2026-06-15", updatedAt: "2026-06-15",
    totalAmount: 45800, purchaseAmount: 32000, billingAmount: 45800,
    grossMargin: 30.1,
    purpose: "営業チームのモニターが老朽化しているため、新規に4台購入したい。デュアルモニター環境の構築により業務効率の向上が見込まれる。",
    items: [
      { name: "Dell 27インチモニター", quantity: 4, unitPrice: 8000, billingAmount: 11450, grossMargin: 30.1 },
    ],
    attachments: ["見積書_Dell.pdf"], approvers: ["佐藤 花子", "高橋 健太"],
  },
  {
    id: "2", no: "0127", title: "社員研修 外部セミナー参加費",
    applicant: "佐藤 花子", department: "総務部", status: "approved",
    createdAt: "2026-06-10", updatedAt: "2026-06-12",
    totalAmount: 120000, purchaseAmount: 100000, billingAmount: 120000,
    grossMargin: 16.7,
    purpose: "新入社員向けのビジネスマナー研修として、外部セミナーへの参加を申請する。",
    items: [
      { name: "ビジネスマナー研修セミナー", quantity: 3, unitPrice: 40000, billingAmount: 40000, grossMargin: 0 },
    ],
    attachments: ["セミナー案内.pdf"], approvers: ["高橋 健太"],
  },
  {
    id: "3", no: "0126", title: "開発用ノートPC購入",
    applicant: "鈴木 一郎", department: "開発部", status: "approved",
    createdAt: "2026-06-05", updatedAt: "2026-06-08",
    totalAmount: 280000, purchaseAmount: 210000, billingAmount: 280000,
    grossMargin: 25.0,
    purpose: "新規プロジェクト開始に伴い、開発者向けの高性能ノートPCが必要。",
    items: [
      { name: "MacBook Pro 14インチ M3", quantity: 2, unitPrice: 105000, billingAmount: 140000, grossMargin: 25.0 },
    ],
    attachments: ["見積書_Apple.pdf", "スペック比較表.xlsx"], approvers: ["佐藤 花子", "高橋 健太"],
  },
  {
    id: "4", no: "0125", title: "マーケティングツール年間契約",
    applicant: "田中 美咲", department: "マーケティング部", status: "rejected",
    createdAt: "2026-06-01", updatedAt: "2026-06-03",
    totalAmount: 360000, purchaseAmount: 300000, billingAmount: 360000,
    grossMargin: 16.7,
    purpose: "マーケティングオートメーションツールの年間ライセンス契約。",
    items: [
      { name: "HubSpot Marketing Hub", quantity: 1, unitPrice: 300000, billingAmount: 360000, grossMargin: 16.7 },
    ],
    attachments: ["見積書_HubSpot.pdf"], approvers: ["高橋 健太"],
  },
  {
    id: "5", no: "0124", title: "オフィス家具更新",
    applicant: "佐藤 花子", department: "総務部", status: "pending",
    createdAt: "2026-05-28", updatedAt: "2026-05-28",
    totalAmount: 185000, purchaseAmount: 148000, billingAmount: 185000,
    grossMargin: 20.0,
    purpose: "執務スペースのデスク・チェアが老朽化しており、社員の健康面を考慮して更新したい。",
    items: [
      { name: "エルゴノミクスチェア", quantity: 5, unitPrice: 25000, billingAmount: 31000, grossMargin: 19.4 },
      { name: "昇降デスク", quantity: 2, unitPrice: 11500, billingAmount: 15000, grossMargin: 23.3 },
    ],
    attachments: ["カタログ.pdf"], approvers: ["高橋 健太"],
  },
  {
    id: "6", no: "0123", title: "クラウドサーバー増設",
    applicant: "鈴木 一郎", department: "開発部", status: "approved",
    createdAt: "2026-05-20", updatedAt: "2026-05-22",
    totalAmount: 96000, purchaseAmount: 80000, billingAmount: 96000,
    grossMargin: 16.7,
    purpose: "サービス利用者増加に伴うインフラ増強のため、AWSインスタンスを追加する。",
    items: [
      { name: "AWS EC2 r6g.xlarge (月額)", quantity: 12, unitPrice: 6667, billingAmount: 8000, grossMargin: 16.7 },
    ],
    attachments: ["AWS見積もり.pdf"], approvers: ["佐藤 花子"],
  },
];
