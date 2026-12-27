import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { Lora, Plus_Jakarta_Sans } from "next/font/google";
import { AppShell, WicktaleLoader } from "@/features/layout";
import { AuthSessionSync } from "@/features/auth";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "Wicktale · Đèn đêm kể chuyện",
    template: "%s | Wicktale",
  },
  description:
    "Web đọc truyện kết hợp nghe audio, ưu tiên thẩm mỹ ấm áp và trải nghiệm đọc chìm đắm.",
};

export default function RootLayout({
  children,
}: {
  readonly children: ReactNode;
}) {
  return (
    <html
      lang="vi"
      className={`${plusJakartaSans.variable} ${lora.variable} h-full antialiased`}
    >
      <body className="ghibli-ambient-bg min-h-full flex flex-col bg-page text-ink selection:bg-lantern-soft selection:text-ink">
        <AuthSessionSync />
        <Suspense fallback={<WicktaleLoader />}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
