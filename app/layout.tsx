import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Us — Check In",
  description: "A private space to say how you're really doing.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased text-plum-900">{children}</body>
    </html>
  );
}
