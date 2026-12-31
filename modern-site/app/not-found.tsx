import type { Metadata } from "next";
import Link from "next/link";
import { FuzzyText } from "@/components/FuzzyText";
import { SiteShell } from "@/components/SiteShell";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <SiteShell>
      <section className="wrap missing">
        <div className="missing-number" aria-hidden="true"><FuzzyText fontSize="clamp(120px, 34vw, 460px)" fontWeight="750 expanded" color="#ff5a72" baseIntensity={0.08} hoverIntensity={0.4} direction="both">404</FuzzyText></div>
        <h1>This page came loose.</h1>
        <p className="lead">It may have moved, or the address may be incorrect.</p>
        <Link className="button" href="/home">Go to the home page</Link>
      </section>
    </SiteShell>
  );
}
