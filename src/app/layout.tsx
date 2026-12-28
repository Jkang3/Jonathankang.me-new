import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import SectionNav from "@/components/SectionNav";
import SiteFooter from "@/components/SiteFooter";
import ThemeCord from "@/components/ThemeCord";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.jonathankang.me"),
  title: "Jonathan Kang",
  description: "Jonathan Kang is a product-minded software engineer. Experience, resume and contact.",
  openGraph: {
    title: "Jonathan Kang",
    description: "Product-minded software engineer",
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "Jonathan Kang" }],
  },
};

export const viewport: Viewport = { themeColor: "#0d1322" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Runs before the first paint: restores a saved light theme, and starts refreshes at the top. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try { if (localStorage.getItem("theme") === "light") document.documentElement.dataset.theme = "light" } catch {}
              history.scrollRestoration = "manual";
              if (location.hash && performance.getEntriesByType("navigation")[0]?.type === "reload") {
                history.replaceState(history.state, "", location.pathname + location.search);
              }
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <a
          href="#main"
          className="fixed top-4 left-4 z-70 -translate-y-24 rounded-full bg-ink px-5 py-2.5 font-medium text-night focus-visible:translate-y-0"
        >
          Skip to content
        </a>
        <header className="site-header fixed inset-x-0 top-0 z-50">
          <SectionNav />
        </header>
        <ThemeCord />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
