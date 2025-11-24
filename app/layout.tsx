import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "몸BTI - 트레이너 관리 시스템",
  description: "피트니스 트레이너를 위한 회원 관리 시스템",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}

