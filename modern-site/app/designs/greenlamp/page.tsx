import type { Metadata } from "next";
import localFont from "next/font/local";
import { DesignBar } from "@/components/DesignBar";
import { AREAS } from "./areas";
import { Hours } from "./Hours";
import { Refill } from "./Refill";
import { Request } from "./Request";
import { Top } from "./Top";
import "./greenlamp.css";

export const metadata: Metadata = {
  title: { absolute: "Green Lamp Pharmacy, a website design by Knotframe" },
  description: "An example website for a neighbourhood chemist that stays open late: see if the shop is open, get a prescription ready and plan the monthly refill.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/designs/greenlamp/" },
};

const anek = localFont({ src: "./fonts/anek-latin.woff2", weight: "500 800", variable: "--anek", display: "swap" });
const atkinson = localFont({ src: "./fonts/atkinson-next.woff2", weight: "200 800", variable: "--atkinson", display: "swap" });
// Only the letters of the shop's Marathi name, and only the rupee sign, are in these two files.
const deva = localFont({ src: "./fonts/anek-devanagari-name.woff2", variable: "--deva", display: "swap", preload: false, adjustFontFallback: false });
const rupee = localFont({ src: "./fonts/atkinson-rupee.woff2", weight: "200 800", variable: "--rupee", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+20B9" }] });

// Atkinson slashes its zeros, which looks odd in times and prices, so the digits come from Anek.
const digits = localFont({ src: "./fonts/anek-digits.woff2", weight: "400 800", variable: "--digits", display: "swap", adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+30-39" }] });

function Pic({ name, w, h, sizes, alt, small = 800, big = 1600 }: { name: string; w: number; h: number; sizes: string; alt: string; small?: number; big?: number }) {
  const at = (n: number) => `/designs/greenlamp/${name}-${n}.webp`;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={at(small)} srcSet={`${at(small)} ${small}w, ${at(big)} ${big}w`} sizes={sizes} width={w} height={h} alt={alt} loading="lazy" decoding="async" />;
}

export default function GreenLamp() {
  return (
    <>
      <DesignBar name="Green Lamp Pharmacy" />
      <div id="top" className={`d-greenlamp ${anek.variable} ${atkinson.variable} ${deva.variable} ${rupee.variable} ${digits.variable}`}>
        <Top />
        <main>
          <section id="hours" className="hours">
            <div className="wrap">
              <h2>Open till 1 am, six nights a week</h2>
              <Hours />
              <div className="reach">
                <div><h3>Where we are</h3><p>Your shop address, Kolhapur. Ground floor, with the green lamp over the shutter.</p></div>
                <div><h3>Getting in</h3><p>There is one step at the door. Ring the bell beside it and we will bring your packet out to you or your car.</p></div>
                <div><h3>Call the counter</h3><p><a href="tel:0000000000">00000 00000</a><br /><a href="mailto:hello@example.com">hello@example.com</a></p></div>
                <p className="urgent"><b>In an emergency, call 112.</b> Do not wait for the shop or for a delivery.</p>
              </div>
            </div>
          </section>

          <section id="prescription" className="prescription">
            <div className="wrap">
              <h2>Get a prescription ready</h2>
              <p className="intro">Show us the prescription now and the packet will be waiting with your name on it.</p>
              <Request />
            </div>
          </section>

          <section id="delivery" className="delivery">
            <figure><Pic name="delivery" w={1600} h={889} sizes="100vw" alt="A delivery rider on a red scooter with a box on the back, crossing a city street at night" /></figure>
            <div className="wrap">
              <div className="d-head"><h2>Home delivery until 10 at night</h2>
                <p>On Sunday the last round leaves by 8 pm. Pay by UPI or cash at the door.</p></div>
              <table>
                <caption>Sample areas and charges</caption>
                <thead><tr><th scope="col">Area</th><th scope="col" className="far">From the shop</th><th scope="col">Usual time</th><th scope="col">Charge</th></tr></thead>
                <tbody>{AREAS.map((a) => <tr key={a.name}><th scope="row">{a.name}</th><td className="far">{a.far}</td><td>{a.time}</td><td>₹{a.charge}</td></tr>)}</tbody>
              </table>
              <ul>
                <li>Keep the original prescription at home. The rider has to see it before handing over the packet.</li>
                <li>Anything that must stay cold travels in an ice box.</li>
                <li>We give the packet to an adult, never leave it at the gate.</li>
              </ul>
            </div>
          </section>

          <section id="refill" className="refill">
            <div className="wrap">
              <div className="r-head">
                <h2>Know the day to reorder</h2>
                <p>For medicines you take every month. Count the strips, put in two numbers and write down the date.</p>
                <Pic name="weekbox" w={1600} h={1301} sizes="(max-width: 900px) 92vw, 40vw" alt="A hand filling a seven-day tablet box on a dark table" />
              </div>
              <Refill />
            </div>
          </section>

          <section id="shop" className="shop">
            <div className="wrap">
              <h2>Also in the shop</h2>
              <div className="s-grid">
                <article className="s-bp">
                  <Pic name="pressure" w={1600} h={1067} sizes="(max-width: 900px) 92vw, 56vw" alt="A blood pressure cuff on an arm, with the reading on a small white monitor" />
                  <h3>Blood pressure check at the counter</h3>
                  <p>10 am to 8 pm, no appointment. Sit down for a few minutes first. We write the reading and the time on a card for you to show your doctor. Sample price ₹30.</p>
                </article>
                <article className="s-baby">
                  <Pic name="baby" w={1600} h={1054} sizes="(max-width: 900px) 92vw, 36vw" alt="A baby’s feet wrapped in a white towel" />
                  <h3>Baby care</h3>
                  <p>Nappies in all sizes, wipes, feeding bottles and teats, soft towels, bath thermometers. On the low shelf by the door, and open to you at midnight.</p>
                </article>
                <article className="s-aid">
                  <Pic name="firstaid" w={1200} h={688} small={700} big={1200} sizes="(max-width: 900px) 92vw, 36vw" alt="Cloth plasters, a roll of tape and a glass thermometer" />
                  <h3>First aid</h3>
                  <p>Plasters, gauze, crepe bandage, tape, cotton and thermometers. We also refill home and office first aid boxes: bring the box with you.</p>
                </article>
                <article className="s-walk">
                  <h3>Help with walking and sitting</h3>
                  <p>Try it in the shop first. We set the height for you.</p>
                  <table>
                    <caption>Sample prices. The deposit comes back when the item does.</caption>
                    <thead><tr><th scope="col">Item</th><th scope="col">Buy</th><th scope="col">Hire for a week</th><th scope="col">Deposit</th></tr></thead>
                    <tbody>
                      <tr><th scope="row">Walking stick</th><td>₹450</td><td>Not hired</td><td>None</td></tr>
                      <tr><th scope="row">Walker, folding</th><td>₹1,600</td><td>₹200</td><td>₹800</td></tr>
                      <tr><th scope="row">Wheelchair</th><td>₹7,500</td><td>₹500</td><td>₹3,000</td></tr>
                      <tr><th scope="row">Commode chair</th><td>₹3,200</td><td>₹300</td><td>₹1,500</td></tr>
                    </tbody>
                  </table>
                </article>
              </div>
            </div>
          </section>

          <section id="counter" className="counter">
            <Pic name="hands" w={1000} h={1083} small={600} big={1000} sizes="(max-width: 900px) 100vw, 44vw" alt="An older person’s hands folded in their lap" />
            <div className="c-text">
              <h2>At the counter</h2>
              <h3>What to bring</h3>
              <ul>
                <li>The prescription on paper, with the doctor’s name and the date</li>
                <li>The old strip or box, if it is a repeat</li>
                <li>Your phone number, so we can call when it is ready</li>
              </ul>
              <h3>Collecting for someone else</h3>
              <p>A son, daughter or neighbour can come. Send the prescription with them, and the name and age of the person it is for.</p>
              <h3>How we check it</h3>
              <p>Prescription medicines are given only against a valid prescription. A pharmacist reads it, checks the packet against it and signs the label. If a line is not clear, we call the doctor’s clinic before we give you anything.</p>
            </div>
          </section>

          <section id="returns" className="returns">
            <div className="wrap">
              <div className="t-text">
                <h2>Bring back what you did not use</h2>
                <p>Sample policy, for the shop to change.</p>
                <dl>
                  <div><dt>Full strips, not opened</dt><dd>Within 7 days with the bill, for a refund. The strip must be uncut and the date easy to read.</dd></div>
                  <div><dt>Opened, cut or out of date</dt><dd>No refund. Hand them over anyway and we send them for safe disposal, so they do not go in the bin or the drain.</dd></div>
                  <div><dt>Anything kept in the fridge</dt><dd>We cannot take it back once it has left the shop.</dd></div>
                </dl>
              </div>
              <Pic name="cabinet" w={1600} h={1013} sizes="(max-width: 900px) 92vw, 44vw" alt="An open white cupboard with bottles standing on the shelf" />
            </div>
          </section>
        </main>
        <footer>
          <div className="wrap">
            <p className="f-name">Green Lamp Pharmacy<span lang="mr">ग्रीन लॅम्प फार्मसी</span></p>
            <div><p>Your shop address, Kolhapur</p><p>Monday to Saturday 8 am to 1 am<br />Sunday 9 am to 11 pm</p></div>
            <div><p><a href="tel:0000000000">00000 00000</a><br /><a href="mailto:hello@example.com">hello@example.com</a></p><p>In an emergency, call 112.</p></div>
            <div className="licence"><h2>The shop’s licence details go here</h2><p>Left empty in this example. A real pharmacy prints its drug licence numbers, the registered pharmacist’s name and its GSTIN in this space.</p></div>
          </div>
        </footer>
      </div>
    </>
  );
}
