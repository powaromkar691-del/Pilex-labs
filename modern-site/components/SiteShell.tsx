import localFont from "next/font/local";
import "@/app/styles/light-beam.css";
import "@/app/styles/site.css";
import "@/app/styles/sections.css";
import "@/app/styles/pages.css";
import "@/app/styles/demo.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

// Anek Latin by Ek Type, Mumbai. One variable family; width and weight do the work.
const anek = localFont({
  src: "../app/fonts/anek-latin.woff2",
  weight: "100 800",
  variable: "--font-anek",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});
// The rupee sign lives in a separate subset.
const anekRupee = localFont({
  src: "../app/fonts/anek-latin-rupee.woff2",
  weight: "100 800",
  variable: "--font-anek-rupee",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "font-stretch", value: "75% 125%" }, { prop: "unicode-range", value: "U+20B9" }],
});

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className={`site ${anek.variable} ${anekRupee.variable}`}>
      <a className="skip-link" href="#content">Skip to content</a>
      <SiteHeader />
      <main id="content">{children}</main>
      <SiteFooter />
    </div>
  );
}
