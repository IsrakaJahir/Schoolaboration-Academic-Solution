import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Schoolaboration", template: "%s · Schoolaboration" },
  description: "Organise course files, share them with classmates, and keep notes and tasks in one place.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">{children}</body>
    </html>
  );
}
