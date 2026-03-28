import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ORACLE — Multi-Agent Process Healing",
  description:
    "Enterprise AI system that detects, reasons about, and heals procurement pipeline anomalies in real time using 5 coordinated AI agents.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
