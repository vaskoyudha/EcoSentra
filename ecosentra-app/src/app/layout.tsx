import type { Metadata } from "next";
import { Inter, Outfit, Playfair_Display } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import PageTransition from "@/components/ui/PageTransition";

// Modern sans-serif for body text
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: 'swap',
});

// Premium display font for headings
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: 'swap',
  weight: ['400', '500', '600', '700', '800', '900'],
});

// Aesthetic serif font
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: 'swap',
  weight: ['400', '500', '600', '700', '800', '900'],
});

export const metadata: Metadata = {
  title: "EcoSentra - Portal Data Lingkungan Terpadu",
  description: "Platform fusion data lingkungan untuk mendukung keputusan berbasis bukti dan partisipasi masyarakat dalam menjaga kelestarian lingkungan Indonesia.",
  keywords: ["lingkungan", "data", "kualitas udara", "sampah", "laporan warga", "Indonesia"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className={`${inter.variable} ${outfit.variable} ${playfair.variable} font-sans antialiased bg-slate-50 text-slate-900`}>
        <AuthProvider>
          <PageTransition />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
