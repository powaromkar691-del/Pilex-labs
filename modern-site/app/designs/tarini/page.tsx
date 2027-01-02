import type { Metadata } from "next";
import localFont from "next/font/local";
import { DesignBar } from "@/components/DesignBar";
import { Header } from "./Header";
import { BridalButton, Pieces, TrayProvider, VisitForm } from "./Tray";
import "./tarini.css";

export const metadata: Metadata = {
  title: { absolute: "Tarini & Daughters, a website design by Knotframe" },
  description: "An example website for a family jewellery shop: choose pieces by occasion, put them on a tray and book a visit to see them.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/designs/tarini/" },
};

const laila = localFont({ src: "./fonts/laila-latin-500-normal.woff2", weight: "500", variable: "--laila", display: "swap" });
const lailaDeva = localFont({ src: "./fonts/laila-deva-subset-500.woff2", weight: "500", variable: "--laila-deva", display: "swap", preload: false, adjustFontFallback: false });
const mukta = localFont({
  src: [
    { path: "./fonts/mukta-latin-400-normal.woff2", weight: "400" },
    { path: "./fonts/mukta-latin-500-normal.woff2", weight: "500" },
    { path: "./fonts/mukta-latin-600-normal.woff2", weight: "600" },
  ], variable: "--mukta", display: "swap",
});
// Mukta keeps the rupee sign in its Devanagari file, so that one glyph is loaded by itself.
const rupee = localFont({ src: "./fonts/mukta-rupee-500.woff2", variable: "--rupee", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+20B9" }] });

const bridal = [
  ["Thushi", "ठुशी", "Close choker of gold beads", "15 to 40 g", "6 weeks"],
  ["Kolhapuri saaj", "साज", "Long necklace of small leaf pendants", "25 to 60 g", "8 weeks"],
  ["Patlya", "पाटल्या", "Flat, broad bangles, one pair", "30 to 60 g", "4 weeks"],
  ["Tode", "तोडे", "Thick twisted kada, one pair", "40 to 80 g", "6 weeks"],
  ["Nath", "नथ", "Nose ring with pearls and a red stone", "3 to 8 g", "3 weeks"],
  ["Mangalsutra", "मंगळसूत्र", "Black beads with two gold vatis", "8 to 30 g", "3 weeks"],
];

const steps = [
  ["Day 1", "Talk and sketch", "Bring a photo, an old piece or only an idea. We draw it with you and write down a gold weight to aim for."],
  ["Week 1", "Check the model", "You see a wax or silver model and try the size. Changes are easy here and hard later."],
  ["Weeks 2 to 5", "Made at the bench", "We cast, solder, set and polish the piece. If the weight moves by more than 2 g, we call you first."],
  ["Week 6", "Weigh and take home", "We weigh it in front of you. You pay for what the scale says, not for the estimate."],
];

const repairs = [
  ["Clean and polish, up to three pieces", "30 minutes, while you wait", "₹300"],
  ["Solder a broken chain", "Same day, if it comes before 4\u00a0pm", "₹350"],
  ["Restring a thushi or mangalsutra", "2 days", "₹450"],
  ["Make a ring larger or smaller", "3 days", "₹600 plus gold"],
  ["Tighten or reset a loose stone", "4 days", "₹500"],
  ["Clean black marks off silver", "Same day", "₹250"],
];

export default function Page() {
  return (
    <>
      <DesignBar name="Tarini & Daughters" />
      <div id="top" className={`d-tarini ${laila.variable} ${lailaDeva.variable} ${mukta.variable} ${rupee.variable}`}>
        <TrayProvider>
          <Header />
          <main>
            <section className="hero" aria-labelledby="t-h1">
              <picture>
                <source media="(max-width: 900px)" srcSet="/designs/tarini/hero-m-700.webp 700w, /designs/tarini/hero-m-1100.webp 1100w" sizes="100vw" width={1100} height={1650} />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/designs/tarini/hero-1200.webp" srcSet="/designs/tarini/hero-1200.webp 1200w, /designs/tarini/hero-2000.webp 2000w" sizes="100vw" width={2000} height={1300} alt="A gold necklace of small flowers and red stones with a pair of earrings, laid out on deep pink cloth" loading="eager" fetchPriority="high" />
              </picture>
              <div className="hero-text">
                <h1 id="t-h1"><span>Pick your pieces.</span> <span>We will have the tray ready.</span></h1>
                <p>Gold, silver and bridal sets, made and repaired by one family in Kolhapur.</p>
                <a className="btn btn-ivory" href="#pieces">Fill your tray</a>
              </div>
            </section>
            <ul className="facts">
              <li>Shop address, Kolhapur</li>
              <li>Tuesday to Sunday, 10.30 am to 8 pm</li>
              <li>Call <a href="tel:0000000000">00000 00000</a></li>
            </ul>

            <section id="pieces" className="pieces" aria-labelledby="t-pieces">
              <div className="intro">
                <h2 id="t-pieces">Fill a tray before you come</h2>
                <p>Add what you like. Before your visit we take those pieces out of the safe, along with two or three similar ones, so you can try them straight away.</p>
              </div>
              <Pieces />
              <p className="small">Sample prices, for this example only. They include making charges and 3% GST at a sample gold rate of ₹12,000 a gram.</p>
            </section>

            <section id="bridal" className="bridal" aria-labelledby="t-bridal">
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/designs/tarini/bride-700.webp" srcSet="/designs/tarini/bride-700.webp 700w, /designs/tarini/bride-1200.webp 1200w" sizes="(max-width: 900px) 100vw, 44vw" width={1200} height={1572} alt="A bride in a bright pink veil looking down, wearing a wide kundan choker, earrings, a nose ring and a forehead ornament" loading="lazy" decoding="async" />
                <figcaption>Kundan choker, jhumka, nath and maang tikka. A full kundan set takes about 10 weeks.</figcaption>
              </figure>
              <div className="bridal-text">
                <h2 id="t-bridal">A Maharashtrian bridal set, piece by piece</h2>
                <p>Most families do not buy it all at once. Start with the pieces that take longest, and use this list to split your budget.</p>
                <table>
                  <thead><tr><th scope="col">Piece</th><th scope="col">Usual weight</th><th scope="col">Order ahead</th></tr></thead>
                  <tbody>
                    {bridal.map(([name, mr, what, grams, weeks]) => (
                      <tr key={name}><th scope="row"><b>{name} <span lang="mr">{mr}</span></b><span>{what}</span></th><td>{grams}</td><td>{weeks}</td></tr>
                    ))}
                  </tbody>
                </table>
                <p className="small">Weights are for 22K gold. We can make most of these lighter or heavier.</p>
                <BridalButton />
              </div>
            </section>

            <section id="made" className="made" aria-labelledby="t-made">
              <h2 id="t-made">Made to order in about six weeks</h2>
              <ol>
                {steps.map(([when, title, text]) => <li key={when}><span>{when}</span><h3>{title}</h3><p>{text}</p></li>)}
              </ol>
              <div className="made-bill">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/designs/tarini/pendant-700.webp" srcSet="/designs/tarini/pendant-700.webp 700w, /designs/tarini/pendant-1200.webp 1200w" sizes="(max-width: 900px) 100vw, 64vw" width={1200} height={813} alt="Close view of a domed gold pendant with red stones and purple bead drops on a broad gold chain" loading="lazy" decoding="async" />
                <div className="bill">
                  <h3>How we work out a bill</h3>
                  <p>Koyari jhumka, one pair, 22K</p>
                  <dl>
                    <div><dt>Gold, 16.2 g at ₹12,000</dt><dd>₹1,94,400</dd></div>
                    <div><dt>Making, 14% of the gold</dt><dd>₹27,216</dd></div>
                    <div><dt>GST, 3%</dt><dd>₹6,648</dd></div>
                    <div className="total"><dt>You pay</dt><dd>₹2,28,264</dd></div>
                  </dl>
                  <p className="small">A sample bill with a sample rate. On the day, we use that day&rsquo;s rate and write each line on your slip. Stones are weighed and billed separately.</p>
                </div>
              </div>
            </section>

            <section id="repairs" className="repairs" aria-labelledby="t-repairs">
              <div>
                <h2 id="t-repairs">Repairs, including pieces you bought elsewhere</h2>
                <p>We weigh your piece in front of you when it comes in and again when it goes out. Both weights go on your slip.</p>
                <div className="care">
                  <h3>Looking after it at home</h3>
                  <p><b>Gold.</b> Wash in lukewarm water with a drop of mild soap. Dry it fully before it goes in the box.</p>
                  <p><b>Silver.</b> Keep it in a closed pouch, away from perfume and bathroom damp.</p>
                  <p><b>Pearls and kundan.</b> No water at all. Wipe with a soft dry cloth after you wear them.</p>
                </div>
              </div>
              <table>
                <thead><tr><th scope="col">Job</th><th scope="col">Time</th><th scope="col">Sample price, from</th></tr></thead>
                <tbody>{repairs.map(([job, time, price]) => <tr key={job}><th scope="row">{job}</th><td>{time}</td><td>{price}</td></tr>)}</tbody>
              </table>
            </section>

            <section id="visit" className="visit" aria-labelledby="t-visit">
              <div className="visit-text">
                <h2 id="t-visit">Book a visit</h2>
                <p>Allow 45 minutes, or 90 for a bridal set. Bring the saree or blouse if you have it. There is nothing to pay for the visit, and you do not have to buy.</p>
                <h3>At the counter</h3>
                <ul>
                  <li>Your tray is laid out before you sit down.</li>
                  <li>You try each piece in daylight, by the front window.</li>
                  <li>We weigh what you like and write the day&rsquo;s price.</li>
                  <li>You take the slip home and decide with your family.</li>
                </ul>
                <dl>
                  <div><dt>Open</dt><dd>Tuesday to Sunday, 10.30 am to 8 pm. Closed on Monday.</dd></div>
                  <div><dt>Find us</dt><dd>Your shop address, Kolhapur, Maharashtra. Add parking and landmark directions here.</dd></div>
                  <div><dt>Ask first</dt><dd><a href="tel:0000000000">00000 00000</a> or <a href="mailto:hello@example.com">hello@example.com</a></dd></div>
                </dl>
              </div>
              <VisitForm />
            </section>
          </main>
          <footer className="foot">
            <p className="foot-name"><span lang="mr">तारिणी आणि कन्या</span></p>
            <div className="foot-row">
              <p>Tarini &amp; Daughters<br />Kolhapur, Maharashtra</p>
              <p>Tuesday to Sunday<br />10.30 am to 8 pm</p>
              <nav aria-label="Footer"><a href="#pieces">Pieces</a><a href="#bridal">Bridal</a><a href="#made">Made to order</a><a href="#repairs">Repairs</a><a href="#visit">Book a visit</a></nav>
              <p>Photographs are for illustration. Ask for the weight and purity of any piece in writing.</p>
            </div>
          </footer>
        </TrayProvider>
      </div>
    </>
  );
}
