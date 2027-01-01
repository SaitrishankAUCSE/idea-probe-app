import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Log In",
  description: "Log in to IdeaProbe to validate startup ideas and see your reports.",
  alternates: { canonical: "/login" },
  openGraph: { title: "Log In | IdeaProbe", description: "Log in to IdeaProbe to validate startup ideas and see your reports.", url: "/login" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
