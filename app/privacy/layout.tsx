import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "IdeaProbe privacy policy: what data we collect and how we use it.",
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy Policy | IdeaProbe", description: "IdeaProbe privacy policy: what data we collect and how we use it.", url: "/privacy" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
