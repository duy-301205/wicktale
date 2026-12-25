import type { Metadata } from "next";
import { JetBrains_Mono, Lora, Plus_Jakarta_Sans } from "next/font/google";
import { AppShell } from "@/features/layout";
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

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "Wicktale — Đèn đêm kể chuyện",
    template: "%s | Wicktale",
  },
  description:
    "Web đọc truyện kết hợp nghe audio, ưu tiên thẩm mỹ ấm áp và trải nghiệm đọc chìm đắm.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${plusJakartaSans.variable} ${lora.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="ghibli-ambient-bg min-h-full flex flex-col bg-page text-ink selection:bg-lantern-soft selection:text-ink">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
