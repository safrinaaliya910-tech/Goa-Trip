import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Goa Moments",
  description:
    "Learn about Goa Moments, a luxury lifestyle membership giving members access to premium stays, dining and experiences across Goa.",
  alternates: { canonical: "/about" },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}