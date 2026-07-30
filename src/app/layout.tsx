import type { Metadata, Viewport } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "HOMIE — Home Ownership Decision Assistant",
  description:
    "Understand which Singapore housing rules may apply, with local AI and official citations.",
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f5f7f4",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-SG">
      <body>{children}</body>
    </html>
  );
}

