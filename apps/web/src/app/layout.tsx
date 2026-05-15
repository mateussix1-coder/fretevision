import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FreteVision",
  description: "Auditoria SaaS de frete por CTE"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
