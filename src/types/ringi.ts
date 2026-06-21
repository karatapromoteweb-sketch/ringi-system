export type RingiStatus = "draft" | "pending" | "approved" | "rejected";

export interface RingiItem {
  name: string;
  quantity: number;
  unitPrice: number;
  billingAmount: number;
  grossMargin: number;
}

export interface Ringi {
  id: string;
  no: string;
  title: string;
  applicant: string;
  department: string;
  status: RingiStatus;
  createdAt: string;
  updatedAt: string;
  totalAmount: number;
  purchaseAmount: number;
  billingAmount: number;
  grossMargin: number;
  purpose: string;
  items: RingiItem[];
  attachments: string[];
  approvers: string[];
}

export interface User {
  id: string;
  name: string;
  department: string;
  email: string;
}
