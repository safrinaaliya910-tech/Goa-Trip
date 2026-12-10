import type { Metadata } from "next";
import type { ReactNode } from "react";

/*
 * Save this file as: app/membership-activities/layout.tsx
 *
 * The activities page is a client component ("use client"), which cannot
 * export metadata, so the page's SEO tags live in this small server layout.
 *
 * If app/membership-activities/layout.tsx already exists, do not overwrite
 * it: keep your existing title and description and add the alternates,
 * openGraph and twitter blocks below to it.
 */
export const metadata: Metadata = {
  title: "Membership Activities",
  description:
    "See what a Goa Moments membership includes: partner hotels and resorts, dining and nightlife privileges, concierge-style support, and answers to common questions.",
  alternates: {
    canonical: "/membership-activities",
  },
  openGraph: {
    type: "website",
    url: "/membership-activities",
    siteName: "Goa Moments",
    locale: "en_IN",
    title: "Membership Activities | Goa Moments",
    description:
      "Explore the hotels, dining, nightlife and concierge-style support included with a Goa Moments membership.",
    images: [
      {
        url: "/images/membership-hero.jpg",
        alt: "Goa Moments membership activities",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Membership Activities | Goa Moments",
    description:
      "Explore the hotels, dining, nightlife and concierge-style support included with a Goa Moments membership.",
    images: ["/images/membership-hero.jpg"],
  },
};

export default function MembershipActivitiesLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}