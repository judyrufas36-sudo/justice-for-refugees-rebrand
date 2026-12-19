import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Justice for Refugees Network Organization | J-RENO",
    template: "%s | J-RENO",
  },
  description:
    "A refugee-led organization advancing justice, peace, and opportunity with refugees, asylum seekers, and host communities in Uganda.",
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
