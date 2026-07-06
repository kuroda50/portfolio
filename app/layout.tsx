import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { BotIdClient } from "botid/client";
import "./globals.css";

/** BotID で保護するルート(連絡先フォームの server action 呼び出し元) */
const protectedRoutes = [{ path: "/contact", method: "POST" as const }];

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Portfolio",
    template: "%s | Portfolio",
  },
  description: "作品・スキル・経歴をまとめたポートフォリオサイト",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <BotIdClient protect={protectedRoutes} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
