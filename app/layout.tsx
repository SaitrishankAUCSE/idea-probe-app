/* ============================================
   ROOT LAYOUT — app/layout.tsx
   ============================================
   
   🎓 TEACHING NOTES:
   
   This is the ROOT LAYOUT — the outermost wrapper for every page in your app.
   In Next.js App Router, layouts are PERSISTENT. When a user navigates from
   /pricing to /validate, this layout stays mounted. Only the {children} swap.
   
   This means:
   1. The Navbar doesn't flicker on page changes
   2. Auth state is preserved across navigation
   3. Fonts only load once
   
   KEY CONCEPTS:
   - `import { Inter } from "next/font/google"` → Next.js auto-optimizes Google Fonts
     It downloads the font at BUILD TIME, self-hosts it, and avoids layout shift.
   - `metadata` export → This sets <title> and <meta> tags for SEO
   - `AuthProvider` → Wraps the entire app so any page can call useAuth()
   ============================================ */

import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SITE_URL, SITE_DESCRIPTION } from "@/lib/site";

/* --- Font Loading ---
   Next.js downloads these at build time and self-hosts them.
   No external requests at runtime = faster load, better privacy.
   
   The `variable` prop creates a CSS custom property:
   --font-inter → used in globals.css as the sans-serif font
   --font-jetbrains → used for code/mono text */
const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

/* --- SEO Metadata ---
   This is equivalent to <title> and <meta name="description"> in HTML.
   Next.js automatically injects these into the <head>.
   
   Individual pages can OVERRIDE this by exporting their own `metadata`. */
export const metadata: Metadata = {
  title: {
    default: "IdeaProbe — Validate Before You Build",
    template: "%s | IdeaProbe", // Pages can set title: "Pricing" → "Pricing | IdeaProbe"
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "startup idea validator",
    "validate startup idea",
    "idea validation tool",
    "startup validation",
    "business idea validator",
    "market sizing",
    "competitor analysis",
    "startup market research",
    "MVP validation",
    "founder tools",
    "AI startup tools",
    "validate before you build",
  ],
  alternates: { canonical: "/" },
  verification: { google: "HLCVEsBUEN5wYHn_sFLVQWSUETPRr6ZzMGDQGyaUIgo" },
  robots: { index: true, follow: true },
  authors: [{ name: "IdeaProbe" }],
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: [{ url: "/icon?v=3", sizes: "512x512", type: "image/png" }],
    apple: [{ url: "/apple-icon?v=3", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "IdeaProbe — Validate Before You Build",
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: "IdeaProbe",
    type: "website",
    images: [
      {
        url: "/opengraph-image?v=3",
        width: 1200,
        height: 630,
        alt: "IdeaProbe — Validate before you build",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "IdeaProbe — Validate Before You Build",
    description: SITE_DESCRIPTION,
    images: ["/opengraph-image?v=3"],
  },
};

/* --- Root Layout Component ---
   This renders the HTML skeleton. Every page is injected as {children}.
   
   The structure is:
   <html>
     <body>
       <AuthProvider>       ← Makes auth available everywhere
         <Navbar />         ← Shows on every page
         <main>{page}</main> ← The actual page content
         <Footer />         ← Shows on every page
       </AuthProvider>
     </body>
   </html> */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              name: "IdeaProbe",
              url: SITE_URL,
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web",
              description: SITE_DESCRIPTION,
              offers: [
                { "@type": "Offer", name: "Free", price: "0", priceCurrency: "INR", description: "3 validations total for lifetime" },
                { "@type": "Offer", name: "Pro Lifetime", price: "499", priceCurrency: "INR", description: "One-time payment, 10 validations per day, PDF and CSV export" },
                { "@type": "Offer", name: "Visionary Lifetime", price: "1999", priceCurrency: "INR", description: "One-time payment, unlimited validations, PDF and CSV export" },
              ],
            }),
          }}
        />
        <AuthProvider>
          {/* Navbar is OUTSIDE of <main> so it's always at the top */}
          <Navbar />
          
          {/* <main> is the content area — it grows to fill available space
              pt-16 adds padding-top to account for the fixed navbar height */}
          <main className="flex-1">
            {children}
          </main>
          
          {/* Footer is always at the bottom, pushed down by flex-1 on main */}
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
