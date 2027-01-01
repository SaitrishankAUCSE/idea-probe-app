import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Sign Up Free",
  description: "Create a free IdeaProbe account and validate 3 startup ideas for lifetime. No card, no subscription.",
  alternates: { canonical: "/signup" },
  openGraph: { title: "Sign Up Free | IdeaProbe", description: "Create a free IdeaProbe account and validate 3 startup ideas for lifetime. No card, no subscription.", url: "/signup" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
