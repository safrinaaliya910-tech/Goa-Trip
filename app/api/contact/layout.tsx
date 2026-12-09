import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Goa Moments",
  description:
    "Get in touch with the Goa Moments team for membership enquiries, partnerships and support.",
  alternates: { canonical: "/contact" },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}