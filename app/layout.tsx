import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/providers";
import "./globals.css";

const SITE_URL = "https://www.goamoments.com";
const SITE_NAME = "Goa Moments";
const SITE_DESCRIPTION =
  "Join Goa Moments for exclusive access to luxury hotels, resorts, dining, nightlife and experiences in Goa. Explore membership benefits and plans.";
const OG_DESCRIPTION =
  "Exclusive membership access to curated stays, dining and experiences in Goa.";
const OG_IMAGE = "/images/about-hero.jpg";

/*
 * DM Sans:
 * Navigation, paragraphs, buttons, labels, forms and numbers.
 */
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
  fallback: ["Arial", "Helvetica", "sans-serif"],
});

/*
 * Playfair Display:
 * Premium and luxury headings.
 */
const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Goa Moments | Luxury Membership & Exclusive Hotel, Dining Offers in Goa",
    template: "%s | Goa Moments",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,

  /*
   * "./" resolves to each page's own URL, so every page gets its own
   * canonical tag. A page that sets its own alternates.canonical overrides this.
   */
  alternates: {
    canonical: "./",
  },

  openGraph: {
    type: "website",
    url: "./",
    siteName: SITE_NAME,
    locale: "en_IN",
    title: "Goa Moments | Luxury Membership in Goa",
    description: OG_DESCRIPTION,
    images: [{ url: OG_IMAGE, alt: "Goa Moments luxury membership in Goa" }],
  },

  twitter: {
    card: "summary_large_image",
    title: "Goa Moments | Luxury Membership in Goa",
    description: OG_DESCRIPTION,
    images: [OG_IMAGE],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  verification: {
    google: [
      "cKmc-hEP2MYewTKPZrkffCK2SivxCjr_28ATvxWHDEc",
      "VXomyzGjAjmG3geQYg9wA2-s--4AErzk1WWCzAUIvgU",
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: "#f5f3ef",
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: "#141414",
    },
  ],
};

/*
 * Site-wide structured data (Organization + WebSite).
 *
 * Add the real values below when they exist. Do not add ratings or reviews
 * here unless they are real, visible on the page and verifiable.
 *   - sameAs: URLs of your real Instagram / Facebook / LinkedIn profiles
 *   - contactPoint: your real support phone number or email
 */
const siteJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/images/logo.png`,
      description: SITE_DESCRIPTION,
      areaServed: {
        "@type": "AdministrativeArea",
        name: "Goa, India",
      },
      // sameAs: ["https://www.instagram.com/your-profile", "https://www.linkedin.com/company/your-page"],
      // contactPoint: {
      //   "@type": "ContactPoint",
      //   contactType: "customer support",
      //   telephone: "+91-XXXXXXXXXX",
      //   email: "support@goamoments.com",
      //   areaServed: "IN",
      //   availableLanguage: ["English"],
      // },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${playfairDisplay.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans antialiased bg-background text-foreground">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(siteJsonLd).replace(/</g, "\\u003c"),
          }}
        />

        <Providers>{children}</Providers>

        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}