import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "selfmadedevs CRM",
  description: "A one-day CRM built with AI agents. Build 01 of Vibecoding a SaaS a day.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#1a0b3d] text-white">
        <nav className="flex items-center gap-6 border-b border-[#00f0ff]/20 px-6 py-4">
          <span className="font-mono font-bold text-[#ff2bd6]">crm/01</span>
          <Link href="/" className="text-[#00f0ff] hover:text-white">Pipeline</Link>
          <Link href="/contacts" className="text-[#00f0ff] hover:text-white">Contacts</Link>
        </nav>
        <main className="p-6">{children}</main>
      </body>
    </html>
  );
}
