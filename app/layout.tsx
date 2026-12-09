import type { Metadata, Viewport } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/providers";
import "./globals.css";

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
  metadataBase: new URL("https://www.goamoments.com"),
  title: {
    default: "Goa Moments | Luxury Membership & Exclusive Hotel, Dining Offers in Goa",
    template: "%s | Goa Moments",
  },
  description:
    "Join Goa Moments for exclusive access to luxury hotels, resorts, dining, nightlife and experiences in Goa. Explore membership benefits and plans.",
  
  openGraph: {
    type: "website",
    url: "https://www.goamoments.com",
    siteName: "Goa Moments",
    title: "Goa Moments | Luxury Membership in Goa",
    description:
      "Exclusive membership access to curated stays, dining and experiences in Goa.",
    images: ["/images/about-hero.jpg"],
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
        <Providers>{children}</Providers>

        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}