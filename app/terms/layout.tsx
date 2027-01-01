import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "IdeaProbe terms of service: plans, one-time UPI payment, refunds and acceptable use.",
  alternates: { canonical: "/terms" },
  openGraph: { title: "Terms of Service | IdeaProbe", description: "IdeaProbe terms of service: plans, one-time UPI payment, refunds and acceptable use.", url: "/terms" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
