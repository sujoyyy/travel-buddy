import React from "react";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PageReveal } from "@/components/layout/PageReveal";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-cream pt-16">
      <main className="flex-1">
        <PageReveal>{children}</PageReveal>
      </main>
      <PublicFooter />
    </div>
  );
}
