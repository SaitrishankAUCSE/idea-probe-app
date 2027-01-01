import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Validate Your Startup Idea",
  description: "Enter your startup idea and get a score out of 100, market sizing, competitors, risks and a roadmap. First 3 validations free for lifetime.",
  alternates: { canonical: "/validate" },
  openGraph: { title: "Validate Your Startup Idea | IdeaProbe", description: "Enter your startup idea and get a score out of 100, market sizing, competitors, risks and a roadmap. First 3 validations free for lifetime.", url: "/validate" },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
