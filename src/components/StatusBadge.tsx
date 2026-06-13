"use client";
import { getStatutColor, getStatutLabel } from "@/lib/utils";

interface StatusBadgeProps {
  statut: string;
}

export default function StatusBadge({ statut }: StatusBadgeProps) {
  const color = getStatutColor(statut);
  const dots: Record<string, string> = {
    success: "var(--success)",
    danger: "var(--danger)",
    warning: "var(--warning)",
    info: "var(--info)",
    teal: "var(--accent-teal)",
  };

  return (
    <span className={`badge badge-${color}`}>
      <span style={{
        width: 6, height: 6, borderRadius: "50%",
        background: dots[color] || "currentColor",
        display: "inline-block", flexShrink: 0,
      }} />
      {getStatutLabel(statut)}
    </span>
  );
}
