import "../styles.css";
import { Layout } from "@/components/Layout";
import { Sidebar, NavItem } from "@/components/Sidebar";

const navItems: NavItem[] = [
  {
    href: "/",
    label: "Дашборд",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    href: "/contacts",
    label: "Контакты",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
  },
  {
    href: "/companies",
    label: "Компании",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 21H2" />
        <path d="M6 21V9a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12" />
        <path d="M6 15h12" />
        <path d="M4 21V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v12" />
        <path d="M18 21V9a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v12" />
      </svg>
    ),
  },
  {
    href: "/pipelines",
    label: "Воронки",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polyline points="23 4 23 10 17 10" />
        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
        <polyline points="1 20 1 14 7 14" />
        <path d="M3.51 9a9 9 0 1 0 2.12 9.36L1 14" />
      </svg>
    ),
  },
  {
    href: "/deals",
    label: "Сделки",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <line x1="12" y1="5" x2="12" y2="19" />
        <polyline points="19 12 12 19 5 12" />
      </svg>
    ),
  },
  {
    href: "/calls",
    label: "Звонки",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
  },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>CRM — amoCRM Clone</title>
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}

"use client";

import React, { useState } from "react";
import { Layout } from "@/components/Layout";
import { Sidebar, NavItem } from "@/components/Sidebar";

function Shell({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const onNavigate = () => setSidebarCollapsed(true);
  const onToggleSidebar = () => setSidebarCollapsed((v) => !v);

  return (
    <>
      <Sidebar
        items={navItems}
        active={typeof window === "object" ? (window.location?.pathname ?? "/") : "/"}
        collapsed={sidebarCollapsed}
        onNavigate={onNavigate}
      />
      <Layout
        title=""
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={onToggleSidebar}
      >
        {children}
      </Layout>
    </>
  );
}
