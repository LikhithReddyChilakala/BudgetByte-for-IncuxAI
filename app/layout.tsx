import type { Metadata } from "next";
import { Outfit, Inter, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});


// The Outfit font for headings and massive amounts
const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

// The Inter font for extreme legibility in UI text
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BudgetByte | Visual Expense Analyzer",
  description: "A premium, zero-friction financial cockpit for students.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("dark", "font-sans", geist.variable)}>
      <body
        className={`${inter.variable} ${outfit.variable} antialiased bg-[#09090B] text-[#FAFAFA] min-h-screen selection:bg-[#3B82F6]/30`}
      >
        <main className="max-w-[1280px] mx-auto p-4 md:p-8">
          {children}
        </main>
      </body>
    </html>
  );
}
