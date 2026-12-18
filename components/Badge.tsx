import React from "react";

export function Badge({ color, children }: { color: string; children: React.ReactNode }) {
  return <span className={`badge badge-${color}`}>{children}</span>;
}

export function StatusBadge({ status }: { status: string }) {
  const colorMap: Record<string, string> = {
    new: "primary",
    active: "success",
    completed: "success",
    pending: "warning",
    missed: "error",
    won: "success",
    lost: "error",
    closed: "info",
    "follow-up": "warning",
  };
  const color = colorMap[status] || "primary";
  return <Badge color={color}>{status}</Badge>;
}
