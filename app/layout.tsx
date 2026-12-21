import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import { ThemeSwitcher } from "@/components/theme-switcher";

import { Public_Sans, Lora, Source_Serif_4 } from "next/font/google"

const publicSans = Public_Sans({ subsets: ["latin"], weight: ["800", "900"], variable: "--font-public-sans" })
const lora = Lora({ subsets: ["latin"], style: ["italic"], weight: ["400"], variable: "--font-lora" })
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif" })

const defaultUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(defaultUrl),
  title: "Next.js and Supabase Starter Kit",
  description: "The fastest way to build apps with Next.js and Supabase",
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.className} ${publicSans.variable} ${lora.variable} ${sourceSerif.variable} antialiased`} suppressHydrationWarning>        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          {/* TEMPORARY: light/dark switch for checking the design. Local only; remove when done. */}
          {process.env.NODE_ENV === "development" && (
            <div className="fixed right-4 bottom-4 z-50 border border-border bg-background shadow-md">
              <ThemeSwitcher />
            </div>
          )}
        </ThemeProvider>
      </body>
    </html>
  );
}
