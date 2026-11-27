import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Medimate — AI-Powered Medical Companion",
  description:
    "Secure diagnostic insights, medical report analysis, and safety-first symptom guidance. Your private, AI-powered health companion.",
  keywords: ["medical", "health", "AI", "diagnostics", "symptom checker", "report analysis"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
