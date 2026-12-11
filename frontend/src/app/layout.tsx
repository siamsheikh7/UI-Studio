import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
  preload: true,
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
  fallback: ["monospace"],
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ui-studio.com"),
  title: {
    default: "UI Studio - AI-Powered Website Builder",
    template: "%s | UI Studio",
  },
  description:
    "Turn thoughtful website briefs into structured, AI-assisted designs and manage every project in one workspace.",
  keywords: ["website builder", "AI", "design", "website projects"],
  authors: [{ name: "UI Studio" }],
  creator: "UI Studio",
  publisher: "UI Studio",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://ui-studio.com",
    siteName: "UI Studio",
    title: "UI Studio - AI-Powered Website Builder",
    description:
      "Manage website projects and generate schema-validated design data with AI. Visual editing and export are planned.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "UI Studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "UI Studio - AI-Powered Website Builder",
    description:
      "Manage website projects and generate schema-validated design data with AI. Visual editing and export are planned.",
    images: ["/og-image.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#09090B" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${inter.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-background text-foreground font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <MotionConfig reducedMotion="user">{children}</MotionConfig>
        </ThemeProvider>
      </body>
    </html>
  );
}