import type { Metadata } from "next";
import localFont from "next/font/local";
import { DesignBar } from "@/components/DesignBar";
import { Show } from "./Show";
import { Header } from "./Header";
import { Opening } from "./Opening";
import { WeddingDay } from "./WeddingDay";
import { Portraits } from "./Portraits";
import { Products } from "./Products";
import { Planner } from "./Planner";
import { Ending } from "./Ending";
import "./nightshow.css";

const title = localFont({ src: "./fonts/rozha-one.woff2", weight: "400", variable: "--ns-title", display: "swap" });
const text = localFont({
  src: [{ path: "./fonts/hind-400.woff2", weight: "400" }, { path: "./fonts/hind-600.woff2", weight: "600" }],
  variable: "--ns-text", display: "swap",
});

export const metadata: Metadata = {
  title: { absolute: "Night Show, a website design by Knotframe" },
  description: "An example website for a photography studio in Kolhapur: weddings, portraits and product photographs, with moving video that freezes into a still photograph as you scroll.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/designs/nightshow/" },
};

export default function NightShowPage() {
  return (
    <>
      <DesignBar name="Night Show" />
      <Show className={`${title.variable} ${text.variable}`}>
        {/* Without JavaScript the clips cannot start, so the page keeps its still layout. */}
        <noscript><style>{`.d-nightshow .needs-js{display:none!important}.d-nightshow .head{position:absolute;left:0;right:0}`}</style></noscript>
        <Header />
        <main>
          <Opening />
          <WeddingDay />
          <Portraits />
          <Products />
          <Planner />
          <Ending />
        </main>
        <footer className="foot">
          <p className="foot-name">Night Show</p>
          <p>Your studio address, Kolhapur. Open Tuesday to Sunday, 10:30 am to 8 pm.</p>
          <p><a href="tel:0000000000">00000 00000</a><a href="mailto:hello@example.com">hello@example.com</a></p>
          <p className="foot-note">Night Show is an example business. The people in these photographs are models, not its customers. Prices are samples.</p>
        </footer>
      </Show>
    </>
  );
}
