import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "./providers";
import { themeScript } from "@/lib/theme/script";
import "./globals.css";

// Atkinson Hyperlegible was drawn by the Braille Institute so the letters
// people mix up (I l 1, O 0, rn m) stay distinct at small sizes. That suits a
// dense project tracker read by programme staff and donor reviewers, and it
// backs the commitments in docs/accessibility.md. The Mono sibling sets
// project codes, slugs and counts in the same voice. Both are variable fonts,
// self-hosted by next/font at build time: nothing loads from Google at runtime.
const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
  // next/font has no metric overrides for Atkinson, so name the fallback
  // stack ourselves rather than let it guess.
  adjustFontFallback: false,
  fallback: ["system-ui", "Segoe UI", "sans-serif"],
});

const atkinsonMono = Atkinson_Hyperlegible_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono-face",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "Consolas", "monospace"],
  // Only codes and counts use it, so it should not compete with the body
  // face for early bandwidth.
  preload: false,
});

// CRITICAL: without this, mobile browsers default to rendering at a 980px
// "desktop viewport" and scale the page down to fit. That makes every
// Tailwind responsive variant (sm:, md:, lg:) silently activate on phones,
// breaking every mobile-specific layout. This tells the browser to use the
// device's actual width (e.g. 390px on iPhone 14) so breakpoints work.
// Do NOT set `maximumScale` or `userScalable: false`. Capping zoom violates
// WCAG 1.4.4 (Resize Text) and is an accessibility anti-pattern — users who
// need to zoom must be able to do so without limit.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Matches --background in each theme so the browser chrome sits flush.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f7fa" },
    { media: "(prefers-color-scheme: dark)", color: "#16181d" },
  ],
};

export const metadata: Metadata = {
  // `template` lets a route set just its own name ("Sign in") and get the
  // product suffix appended, so tab titles, history and bookmarks are
  // distinguishable instead of every page reading "DC&A Hub PMS".
  title: {
    default: "DC&A Hub PMS",
    template: "%s · DC&A Hub PMS",
  },
  description: "DC&A Hub Project Management System",
  // Point the browser tab icon at our DC&A Hub assets. Without this explicit
  // configuration Next.js falls back to its default favicon.
  icons: {
    icon: [{ url: "/logo.png", type: "image/png" }],
    apple: [{ url: "/logo.png" }],
    shortcut: ["/logo.png"],
  },
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${atkinson.variable} ${atkinsonMono.variable} h-full antialiased`}
    >
      <head>
        {/* Pre-paint theme application. A raw <script> in <head> runs before
            React hydrates and before first paint, avoiding the dark/light
            flash. next/script with beforeInteractive can't be used here
            because React 19 warns when a <script> is rendered inside the
            React tree (in <body>). */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>
        <Providers>
          {children}
          <Toaster richColors closeButton position="bottom-right" />
        </Providers>
      </body>
    </html>
  );
}
