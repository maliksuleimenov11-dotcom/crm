"use client";

import React from "react";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
}

export function Sidebar({
  items,
  active,
  collapsed,
  onNavigate,
}: {
  items: NavItem[];
  active: string;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  return (
    <nav className={`sidebar${collapsed ? " collapsed" : ""}`}>
      <div className="sidebar-brand">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M17 12h-5v5h-2v-5H7v-2h5V7h2v5h5v2z" />
        </svg>
        {!collapsed && <span style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>CRM</span>}
      </div>
      <div className="sidebar-nav">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className={active === item.href ? "active" : ""}
            onClick={() => onNavigate()}
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </a>
        ))}
      </div>
    </nav>
  );
}
