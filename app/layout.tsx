import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RE.HAB",
  description: "Area riservata per fisioterapisti e pazienti"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
