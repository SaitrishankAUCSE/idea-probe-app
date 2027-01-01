import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Pricing — One-Time Lifetime Plans",
  description: "IdeaProbe pricing: Free 3 validations total for lifetime, Pro ₹499 one-time lifetime with 10 validations/day, Visionary ₹1,999 one-time lifetime unlimited. No subscription.",
  alternates: { canonical: "/pricing" },
  openGraph: { title: "Pricing — One-Time Lifetime Plans | IdeaProbe", description: "IdeaProbe pricing: Free 3 validations total for lifetime, Pro ₹499 one-time lifetime with 10 validations/day, Visionary ₹1,999 one-time lifetime unlimited. No subscription.", url: "/pricing" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
