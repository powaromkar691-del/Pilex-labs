"use client";

import Link from "next/link";

/** Shown if a page fails while someone is using it. The header and footer stay. */
export default function PageError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="missing">
      <h1>This page stopped working.</h1>
      <p className="lead">Try it again. If it keeps happening, message us on WhatsApp and we’ll help you from there.</p>
      <div className="actions"><button type="button" className="button" onClick={reset}>Try again</button><Link className="link" href="/products">See the products</Link></div>
    </section>
  );
}
