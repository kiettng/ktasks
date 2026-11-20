import type { Metadata } from "next";
import "./globals.css";
import "./jakarta.css";
import "./focus-theme.css";
import "./workspace-controls.css";
import "./modern-workspace.css";
import "./inline-workspace.css";
import "./comfortable-workspace.css";

export const metadata: Metadata = {
  title: "KTASKS — Không gian để tập trung",
  description: "Quản lý dự án và công việc cá nhân. Gọn gàng, linh hoạt, trên một màn hình.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased">{children}</body>
    </html>
  );
}

import "./flexible-workspace.css";

import "./ktasks-workspace.css";
