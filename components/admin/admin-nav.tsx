"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/admin", label: "ダッシュボード" },
  { href: "/admin/proposals", label: "提案" },
  { href: "/admin/works", label: "作品" },
  { href: "/admin/profile", label: "プロフィール" },
  { href: "/admin/skills", label: "スキル" },
  { href: "/admin/career", label: "経歴" },
  { href: "/admin/updates", label: "更新履歴" },
  { href: "/admin/messages", label: "メッセージ" },
];

export function AdminNav({
  pendingCount,
  userButton,
}: {
  pendingCount: number;
  userButton: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const renderLink = (link: { href: string; label: string }) => (
    <Link
      key={link.href}
      href={link.href}
      onClick={() => setOpen(false)}
      className={`flex items-center gap-1.5 rounded-md px-3 py-2 text-sm transition ${
        isActive(link.href)
          ? "bg-accent/10 font-medium text-accent"
          : "text-muted hover:text-foreground"
      }`}
    >
      {link.label}
      {link.href === "/admin/proposals" && pendingCount > 0 && (
        <span className="rounded-full bg-accent px-1.5 text-xs font-semibold text-white dark:text-neutral-900">
          {pendingCount}
        </span>
      )}
    </Link>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="管理メニューを開閉"
            aria-expanded={open}
            className="rounded-md border border-border p-2 lg:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {open ? (
                <path d="M6 6l12 12M6 18L18 6" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
          <Link href="/admin" className="font-bold" onClick={() => setOpen(false)}>
            管理画面
          </Link>
        </div>
        <nav className="hidden items-center lg:flex">{links.map(renderLink)}</nav>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs text-muted hover:text-accent">
            サイトを見る ↗
          </Link>
          {userButton}
        </div>
      </div>
      {open && (
        <nav className="grid grid-cols-2 gap-1 border-t border-border px-4 py-3 lg:hidden">
          {links.map(renderLink)}
        </nav>
      )}
    </header>
  );
}
