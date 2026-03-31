import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Savarkar | Digital Heritage Archive",
  description: "The definitive digital collection of Vinayak Damodar Savarkar's life and literaty works.",
  keywords: ["Savarkar", "Hindutva", "Indian History", "1857 Rebellion", "Archive"],
  authors: [{ name: "Savarkar Digital Project" }],
  openGraph: {
    title: "Savarkar | Digital Heritage Archive",
    description: "The definitive digital collection of Vinayak Damodar Savarkar's life and literaty works.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark h-full">
      <body
        className={`${inter.variable} ${playfair.variable} font-sans bg-background text-foreground min-h-full flex flex-col antialiased selection:bg-accent-saffron/30`}
      >
        <div className="fixed inset-0 -z-50 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-950 to-black overflow-hidden" />
        <div className="fixed inset-0 -z-40 bg-[url('/noise.png')] opacity-20 mix-blend-soft-light pointer-events-none" />
        {children}
      </body>
    </html>
  );
}
