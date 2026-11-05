import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import ResetStorageOnLoad from "@/components/reset-storage-on-load";
import { AppReadyProvider } from "@/components/app-ready-provider";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bunnecho",
  description: "Bunnecho",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      className={`${geistMono.variable} antialiased`}
    >
      <body>
        <ResetStorageOnLoad />
        <AppReadyProvider>{children}</AppReadyProvider>
      </body>
    </html>
  );
}
