import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Warm Up — a little progress goes a long way",
  description: "A calm, simple place to keep track of your to-dos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
