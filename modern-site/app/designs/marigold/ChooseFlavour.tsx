"use client";

import type { Flavour } from "./menu";

/** Goes to the order form with this flavour already chosen. */
export function ChooseFlavour({ flavour, children, className = "btn btn-dark" }: { flavour: Flavour; children: React.ReactNode; className?: string }) {
  return <a className={className} href="#order" onClick={() => window.dispatchEvent(new CustomEvent("marigold:flavour", { detail: flavour }))}>{children}</a>;
}
