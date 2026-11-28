import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "subs-manager 订阅管理",
  description: "简单的个人订阅管理：续费日期、到期提醒与月均支出汇总",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <header className="site-header">
          <Link href="/" className="brand">
            subs-manager
          </Link>
          <nav>
            <Link href="/subscriptions/new" className="btn btn-primary">
              + 新增订阅
            </Link>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
