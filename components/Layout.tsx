import React from "react";

export function Layout({
  children,
  title,
  action,
  sidebarCollapsed,
  onToggleSidebar,
}: {
  children: React.ReactNode;
  title?: string;
  action?: React.ReactNode;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}) {
  return (
    <div className={`main-content${sidebarCollapsed ? " collapsed" : ""}`}>
      <div className="header">
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button
            className="btn btn-secondary"
            onClick={onToggleSidebar}
            aria-label="Toggle sidebar"
          >
            ☰
          </button>
          {title && <h1>{title}</h1>}
        </div>
        <div className="header-actions">{action}</div>
      </div>
      {children}
    </div>
  );
}
