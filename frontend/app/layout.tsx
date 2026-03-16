import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NearMe Kasi",
  description:
    "Real-time local economy layer for township communities: see what is open, busy or closing soon near you.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white-smoke/80 text-text antialiased">
        <div className="mx-auto flex min-h-screen max-w-xl flex-col bg-white-smoke/75 px-4 pb-6 pt-4">
          {children}
        </div>
      </body>
    </html>
  );
}
