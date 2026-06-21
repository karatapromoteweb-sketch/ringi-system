import { RingiStatus } from "@/types/ringi";

const config: Record<RingiStatus, { label: string; bg: string; text: string }> = {
  draft: { label: "下書き", bg: "bg-bg", text: "text-text-sub" },
  pending: { label: "承認待ち", bg: "bg-warning-bg", text: "text-warning" },
  approved: { label: "承認済み", bg: "bg-success-bg", text: "text-success" },
  rejected: { label: "却下", bg: "bg-danger-bg", text: "text-danger" },
};

export default function StatusBadge({ status }: { status: RingiStatus }) {
  const c = config[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}>
      {c.label}
    </span>
  );
}
