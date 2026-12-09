import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Membership Plans & Benefits",
  description:
    "Explore Goa Moments membership plans and benefits, including access to luxury hotels, resorts, dining and experiences in Goa.",
  alternates: { canonical: "/membership" },
};

export default function MembershipLayout({ children }: { children: React.ReactNode }) {
  return children;
}