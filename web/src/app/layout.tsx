import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { SerwistProvider } from "@serwist/turbopack/react";
import "./globals.css";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { FluidCursor } from "@/components/micro/fluid-cursor";
import { ScrollIndicator } from "@/components/micro/scroll-indicator";
import { ContrastCursor } from "@/components/micro/contrast-cursor";
import { NeuralBg } from "@/components/backgrounds/neural-bg";
import { ThemeTransitionLoader } from "@/components/theme-transition-loader";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";
import { DARK_MODE_CLASS, LIGHT_MODE_CLASS, THEME_STORAGE_KEY } from "@/lib/theme";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const jetBrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: siteConfig.keywords,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    images: [
      {
        url: `${siteConfig.url}/og.svg`,
        width: 1200,
        height: 630,
        alt: siteConfig.title,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    creator: "@romanmakes",
    images: [`${siteConfig.url}/og.svg`],
  },
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon-512x512.png", type: "image/png", sizes: "512x512" },
      { url: "/favicon.ico", rel: "shortcut icon" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#020617" },
  ],
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.name,
  url: siteConfig.url,
  jobTitle: "Principal Design Engineer",
  worksFor: {
    "@type": "Organization",
    name: "Independent Studio",
  },
  sameAs: [siteConfig.social.github, siteConfig.social.linkedin, siteConfig.social.twitter],
};

const themeInitializer = `
(() => {
  try {
    const storageKey = ${JSON.stringify(THEME_STORAGE_KEY)};
    const lightClass = ${JSON.stringify(LIGHT_MODE_CLASS)};
    const darkClass = ${JSON.stringify(DARK_MODE_CLASS)};
    const stored = localStorage.getItem(storageKey);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    const theme = stored === "dark" || stored === "light" ? stored : prefersDark;
    const targetClass = theme === "dark" ? darkClass : lightClass;
    const root = document.documentElement;
    const body = document.body;
    root.classList.remove(lightClass, darkClass);
    root.classList.add(targetClass);
    body.classList.remove(lightClass, darkClass);
    body.classList.add(targetClass);
  } catch (_error) {
    document.documentElement.classList.add(${JSON.stringify(LIGHT_MODE_CLASS)});
    document.body.classList.add(${JSON.stringify(LIGHT_MODE_CLASS)});
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={cn(
          "bg-background text-foreground antialiased",
          inter.variable,
          spaceGrotesk.variable,
          jetBrains.variable,
          LIGHT_MODE_CLASS,
        )}
      >
        <script dangerouslySetInnerHTML={{ __html: themeInitializer }} suppressHydrationWarning />
        {/* Registers the service worker; like next-pwa before it, not in development. */}
        <SerwistProvider swUrl="/serwist/sw.js" disable={process.env.NODE_ENV === "development"}>
          <ThemeProvider>
            <ThemeTransitionLoader />
            <ScrollIndicator />
            <FluidCursor className="hidden md:block" />
            <ContrastCursor />
            <NeuralBg className="opacity-90" />
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
            >
              Skip to content
            </a>
            <div className="noise-layer" aria-hidden />
            <div className="relative z-10 flex min-h-screen flex-col">
              <Navigation />
              <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 pb-12">
                {children}
              </main>
              <Footer />
            </div>
          </ThemeProvider>
        </SerwistProvider>
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
