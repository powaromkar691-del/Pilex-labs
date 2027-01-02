import type { Metadata } from "next";
import localFont from "next/font/local";
import { DesignBar } from "@/components/DesignBar";
import { Pic } from "./Pic";
import { Plan } from "./Plan";
import { VisitForm } from "./VisitForm";
import "./plinth.css";

const commissioner = localFont({ src: "./fonts/commissioner-flared.woff2", weight: "100 900", variable: "--plinth-font", display: "swap" });

export const metadata: Metadata = {
  title: { absolute: "Plinth & Court, a website design by Knotframe" },
  description: "An example website for an architecture and interiors practice, with a floor plan you can walk through room by room, project facts, materials, typical timings and a site visit request.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/designs/plinth/" },
};

/** Weeks for a house of about 2,000 sq ft. `from` is where the stage starts if every earlier stage takes its longest time. */
const stages = [
  { name: "Visit and brief", time: "1 week", from: 0, to: 1, you: "Who lives here, what you can spend, what must stay on the plot." },
  { name: "Plan and model", time: "3 to 4 weeks", from: 1, to: 5, you: "The room layout. We change a card model until you agree." },
  { name: "Drawings and permission", time: "6 to 10 weeks", from: 5, to: 15, you: "Floors, windows and fittings, so the price is fixed before work starts." },
  { name: "Lime marking, digging, plinth", time: "6 to 8 weeks", from: 15, to: 23, you: "Walk the full-size plan on the ground. Last easy day to move a wall." },
  { name: "Walls and slabs", time: "17 to 22 weeks", from: 23, to: 45, you: "Switch, tap and light points, marked on the bare walls with you." },
  { name: "Plaster, floors, teak work", time: "17 to 22 weeks", from: 45, to: 67, you: "Approve one finished sample of each surface before we do the rest." },
  { name: "Checking and handover", time: "2 to 3 weeks", from: 67, to: 70, you: "A list of faults, fixed before the last payment." },
];

export default function Page() {
  return (
    <>
      <DesignBar name="Plinth & Court" />
      <div className={`d-plinth ${commissioner.variable}`}>
        <header className="top">
          <a className="brand" href="#top">Plinth &amp; Court</a>
          <nav aria-label="Main">
            <a href="#projects">Projects</a>
            <a href="#plan">Floor plan</a>
            <a href="#stages">Stages</a>
            <a href="#visit">Site visit</a>
          </nav>
        </header>

        <main>
          <section className="hero" id="top">
            <div className="hero-photo">
              <Pic name="sitting" first sizes="100vw" alt="Sitting room open to a small pool and banana plants, with a cane chair on a polished grey cement floor" />
              <p className="hero-caption">Sitting room, <span>Water Court House, </span>14 × 16½ ft</p>
            </div>
            <div className="plinth-band">
              <h1>Courtyard houses, designed and built in Kolhapur</h1>
              <div>
                <p>One team draws your home, builds it and fits out the inside. Flats, shops and small offices too.</p>
                <a className="btn" href="#visit">Book a site visit</a>
              </div>
            </div>
          </section>

          <section className="lead" id="projects">
            <div className="lead-text">
              <h2>Water Court House</h2>
              <p>A family of five wanted light in every room on a plot with neighbours close on both sides. So the house turns its back to them and opens to a court in the middle, with a pool six feet wide.</p>
              <dl className="facts">
                <div><dt>Place</dt><dd>Tarabai Park, Kolhapur</dd></div>
                <div><dt>Plot</dt><dd>60 × 40 ft, 2,400 sq ft</dd></div>
                <div><dt>Built-up area</dt><dd>1,954 sq ft on two floors</dd></div>
                <div><dt>Rooms</dt><dd>3 bedrooms, study, puja</dd></div>
                <div><dt>Structure</dt><dd>Concrete frame, 9 in brick walls</dd></div>
                <div><dt>Time on site</dt><dd>11 months</dd></div>
              </dl>
              <p className="honest">The projects on this page are examples, written to show how this website presents finished work.</p>
            </div>
            <figure>
              <Pic name="court" sizes="(max-width: 900px) 100vw, 66vw" alt="The court at dusk: a narrow pool and dark timber deck between white walls, with an open stair to the first floor" />
              <figcaption>The court at dusk, seen from the sitting room door. The stair goes up to two bedrooms and a terrace.</figcaption>
            </figure>
          </section>

          <section className="floor" id="plan">
            <div className="floor-head">
              <h2>Walk through your house before we dig</h2>
              <p>On the first day on site we mark the ground floor at full size in white lime powder, so you can stand in every room while a wall is still easy to move. This is that drawing for the Water Court House. Choose a room.</p>
            </div>
            <Plan />
          </section>

          <section className="works" aria-labelledby="more-work">
            <h2 id="more-work">A hill house, a flat and a waiting lounge</h2>

            <article className="work stone">
              <Pic name="stone" sizes="100vw" alt="Long low house with brown stone walls and dark flat roofs, lit from inside at dusk among trees" />
              <div className="work-text">
                <h3>House on the Panhala road</h3>
                <p>The plot drops nine feet from back to front. We kept the slope, tucked the cars under the bedroom and saved the cost of a tall retaining wall. The stone was split on site.</p>
                <dl className="facts">
                  <div><dt>Plot</dt><dd>11,200 sq ft, sloping</dd></div>
                  <div><dt>Built-up area</dt><dd>3,450 sq ft</dd></div>
                  <div><dt>Walls</dt><dd>Split brown stone on brick</dd></div>
                  <div><dt>Time on site</dt><dd>15 months</dd></div>
                </dl>
              </div>
            </article>

            <article className="work flat">
              <Pic className="flat-a" name="kitchen" sizes="(max-width: 700px) 100vw, 50vw" alt="Kitchen with wood veneer cupboards, black ribbed shutters, a glass crockery unit and an island" />
              <Pic className="flat-b" name="plaster" sizes="(max-width: 640px) 100vw, 30vw" alt="Bed with striped linen against a hand-trowelled lime plaster wall" />
              <div className="work-text">
                <h3>Two-bedroom flat, Rajarampuri</h3>
                <p>The builder gave them a closed kitchen and shiny tiles. We took out one wall, added an island with four drawers for masala tins, and plastered the bedrooms in lime.</p>
                <dl className="facts">
                  <div><dt>Carpet area</dt><dd>1,080 sq ft</dd></div>
                  <div><dt>Kitchen</dt><dd>Teak veneer, black ribbed shutters</dd></div>
                  <div><dt>Time on site</dt><dd>12 weeks</dd></div>
                </dl>
              </div>
            </article>

            <article className="work lounge">
              <Pic name="office" sizes="100vw" alt="Waiting lounge with a curved screen of teak battens, low chairs and a pale terrazzo floor" />
              <div className="work-text">
                <h3>Waiting lounge, Shiroli</h3>
                <p>A curved screen of teak battens hides the files and softens the sound, so calls at the desk are not heard by everyone waiting.</p>
                <dl className="facts">
                  <div><dt>Area</dt><dd>1,600 sq ft</dd></div>
                  <div><dt>Floor</dt><dd>Terrazzo, poured in place</dd></div>
                  <div><dt>Time on site</dt><dd>9 weeks, nights only</dd></div>
                </dl>
              </div>
            </article>
          </section>

          <section className="materials" id="materials">
            <div className="lime">
              <h2>Four materials we use again and again</h2>
              <h3>Lime plaster</h3>
              <p>It is the wall behind these words. Three coats, 12 mm thick, trowelled by hand. It lets damp walls dry out in the monsoon, and it needs no paint. Small hairlines are normal and can be rubbed back with a wet sponge.</p>
            </div>
            <figure className="basalt">
              <Pic name="m-basalt" sizes="(max-width: 900px) 100vw, 50vw" alt="Dark basalt garden wall with creepers, behind two white bowls on a teak table" />
              <figcaption><h3>Black basalt</h3><p>Quarried in this district. We use it for plinths, boundary walls and outdoor steps, because rain and red soil do not stain it. Rough faced outside, honed where feet go bare.</p></figcaption>
            </figure>
            <figure className="teak">
              <Pic name="m-teak" sizes="(max-width: 900px) 100vw, 50vw" alt="Edge of a solid teak dining table with teak chairs" />
              <figcaption><h3>Teak</h3><p>For doors, windows and tables. Seasoned for a year, joined without nails and oiled, not varnished. Outdoor shutters want fresh oil every second summer.</p></figcaption>
            </figure>
            <figure className="cement">
              <Pic name="m-floor" sizes="(max-width: 900px) 100vw, 40vw" alt="Polished grey cement floor under a turned wood table" />
              <figcaption><h3>Polished cement</h3><p>Grey as you see here, or red oxide, the colour behind the floor plan above. One pour, no joints to scrub, cool underfoot in April. It marks with lemon and haldi until the wax builds up, so we do kitchens in stone if you prefer.</p></figcaption>
            </figure>
          </section>

          <section className="stages" id="stages">
            <div className="stages-head">
              <h2>About 12 to 16 months, from first visit to keys</h2>
              <p>Typical timings for a house of about 2,000 sq ft. The bars show the longer end of each stage. A flat interior usually takes 10 to 14 weeks, a shop or small office 6 to 10.</p>
            </div>
            <ol>
              {stages.map((s) => (
                <li key={s.name}>
                  <h3>{s.name}</h3>
                  <p>{s.you}</p>
                  <div className="bar" style={{ "--from": s.from / 70, "--span": (s.to - s.from) / 70 } as React.CSSProperties}><i /><span>{s.time}</span></div>
                </li>
              ))}
            </ol>
          </section>

          <section className="visit" id="visit">
            <div className="visit-text">
              <h2>Start with a visit to your plot or flat</h2>
              <p>Two of us come, usually on a Tuesday or Saturday morning. It takes about 90 minutes. Sample fee: 1,500 rupees within Kolhapur city, taken off the design fee if you go ahead.</p>
              <div className="lists">
                <div>
                  <h3>What we do there</h3>
                  <ul>
                    <li>Measure the plot and its levels</li>
                    <li>Note sun, wind, trees and the neighbours’ windows</li>
                    <li>Check road width, drain and power points</li>
                    <li>Talk through rooms and budget, and tell you plainly if they do not match</li>
                  </ul>
                </div>
                <div>
                  <h3>What to keep ready</h3>
                  <ul>
                    <li>7/12 extract or property card</li>
                    <li>Plot or layout drawing, NA order if you have it</li>
                    <li>For a flat, the builder’s floor plan</li>
                    <li>Three photos of rooms you like</li>
                  </ul>
                </div>
              </div>
            </div>
            <VisitForm />
          </section>
        </main>

        <footer>
          <p className="foot-name">Plinth &amp; Court</p>
          <div className="foot-cols">
            <address>Studio and sample room<br />First floor, example address<br />Nagala Park, Kolhapur 416003</address>
            <p>Monday to Saturday, 10 am to 6.30 pm<br />Samples can be seen without an appointment<br />Closed on Sundays</p>
            <p><a href="tel:0000000000">00000 00000</a><br /><a href="mailto:hello@example.com">hello@example.com</a></p>
            <p>We visit sites in Kolhapur, Ichalkaranji, Sangli, Kagal and Panhala.</p>
          </div>
        </footer>
      </div>
    </>
  );
}
