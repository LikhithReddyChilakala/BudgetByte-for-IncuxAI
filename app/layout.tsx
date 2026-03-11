import type { Metadata } from "next";
import { Outfit, Inter, Geist } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });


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
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body
        className={`${inter.variable} ${outfit.variable} antialiased bg-[#0B0F19] text-[#F8FAFC] min-h-screen selection:bg-indigo-500/30`}
      >
        <div className="fixed inset-0 bg-noise z-0 pointer-events-none mix-blend-overlay"></div>
        <main className="relative z-10 max-w-6xl mx-auto px-6 py-6 md:py-10">
          {children}
        </main>
        <Toaster />
      </body>
    </html>
  );
}
