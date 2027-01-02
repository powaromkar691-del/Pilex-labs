import type { Metadata } from "next";
import localFont from "next/font/local";
import { DesignBar } from "@/components/DesignBar";
import { ClassTimes } from "./ClassTimes";
import { Menu } from "./Menu";
import { Timetable } from "./Timetable";
import "./ironroot.css";

const display = localFont({ src: "./fonts/alumni-sans.woff2", weight: "100 900", variable: "--font-display", display: "swap" });
const displayRupee = localFont({ src: "./fonts/alumni-rupee.woff2", weight: "100 900", variable: "--font-display-rupee", display: "swap", preload: false, adjustFontFallback: false });
const text = localFont({ src: "./fonts/archivo.woff2", weight: "100 900", variable: "--font-text", display: "swap" });
const textRupee = localFont({ src: "./fonts/archivo-rupee.woff2", weight: "100 900", variable: "--font-text-rupee", display: "swap", preload: false, adjustFontFallback: false });

export const metadata: Metadata = {
  title: { absolute: "Ironroot, a website design by Knotframe" },
  description: "Example website for a strength gym in Kolhapur: a week timetable you can filter, trial booking, a clay wrestling pit, membership prices and opening hours.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/designs/ironroot/" },
};

type Shot = { name: string; alt: string; width: number; height: number; sizes: string; big?: number; small?: number; eager?: boolean; className?: string };
function Shot({ name, alt, width, height, sizes, big = 1600, small = 800, eager = false, className }: Shot) {
  const src = (w: number) => `/designs/ironroot/${name}-${w}.webp`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} src={src(small)} srcSet={`${src(small)} ${small}w, ${src(big)} ${big}w`} sizes={sizes} width={width} height={height} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding={eager ? "sync" : "async"} />
  );
}

const hours = [
  ["Monday to Friday", "5:30 am to 12:30 pm", "4 pm to 10 pm"],
  ["Saturday", "6 am to 1 pm", "4 pm to 8 pm"],
  ["Sunday", "7 am to 12 noon", "Closed"],
];

const kit = [
  ["Lifting platforms", "6, each 2.4 × 2.4 m"],
  ["Squat racks with safety arms", "6"],
  ["Barbells", "10 at 20 kg, 4 at 15 kg, 2 at 10 kg"],
  ["Rubber plates", "1.25 to 25 kg, 1,400 kg in all"],
  ["Dumbbells", "Pairs from 2.5 to 40 kg"],
  ["Kettlebells", "8 to 32 kg"],
  ["Gada and jodi", "5 to 20 kg, four pairs of clubs"],
  ["Rowing machines", "4"],
  ["Sleds", "2, on a 15 m lane"],
  ["Climbing ropes", "2, 5 m high"],
];

const plans = [
  { name: "Open floor", what: "Racks, platforms and weights in all open hours. No classes.", prices: ["1,200", "3,200", "10,800"] },
  { name: "Floor and 3 classes", what: "Open floor, and any three classes a week except clay wrestling.", prices: ["1,900", "5,100", "17,400"] },
  { name: "Everything", what: "Open floor, every class and the clay pit.", prices: ["2,600", "7,000", "24,000"] },
];

/** Floor plan, 1 unit = 10 cm. */
function Plan() {
  return (
    <svg className="plan" viewBox="0 0 376 200" role="img" aria-label="Floor plan. A 24 by 15 metre hall with six platforms and six racks along the north wall, a 15 metre sled lane, the dumbbell wall, rowers and changing rooms. A covered walk leads to the 9 by 9 metre clay pit.">
      <g className="walls"><path d="M8 168V18h240v62M248 104v64H150M126 168H8" /><path d="M262 48h104v104H262V104M262 80V48" strokeDasharray="5 3" /></g>
      <g className="mats">{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><rect x={14 + i * 38.6} y="24" width="26" height="24" /><path d={`M${16 + i * 38.6} 36h22`} className="bar" /><rect x={18.5 + i * 38.6} y="31" width="3.4" height="10" className="disc" /><rect x={32.5 + i * 38.6} y="31" width="3.4" height="10" className="disc" /><path d={`M${17 + i * 38.6} 54v10h20v-10`} className="rack" /></g>)}</g>
      <rect className="lane" x="14" y="76" width="150" height="20" />
      <path className="bar" d="M14 108h120M14 113h120" strokeDasharray="4 3" />
      {[0, 1, 2, 3].map((i) => <rect key={i} className="rower" x={176 + i * 16} y="74" width="6" height="24" />)}
      <path className="inner" d="M8 128h70v40M78 148H8M178 168v-36h70" />
      <rect className="clay" x="269" y="55" width="90" height="90" />
      <circle className="ring" cx="314" cy="100" r="32" />
      <path className="walk" d="M250 86h12M250 98h12" />
      <g className="names">
        <text x="14" y="72">Six platforms, six racks</text><text x="20" y="88.6">Sled lane, 15 m</text><text x="14" y="122">Dumbbells, kettlebells, gada</text>
        <text x="176" y="109">Rowers</text><text x="12" y="140.500">Women’s changing</text><text x="12" y="160.500">Men’s changing</text><text x="184" y="152">Front desk, lockers</text>
        <text x="127" y="178">Entrance</text><text x="314" y="98" textAnchor="middle" className="on-clay">Clay pit</text><text x="314" y="107" textAnchor="middle" className="on-clay">9 × 9 m</text>
        <text x="128" y="13" textAnchor="middle">24 m</text><text x="314" y="43" textAnchor="middle">Open shed with a tin roof</text><text x="269" y="165">Foot wash and shower</text>
      </g>
    </svg>
  );
}

export default function Page() {
  return (
    <>
      <DesignBar name="Ironroot" />
      <div className={`d-ironroot ${display.variable} ${displayRupee.variable} ${text.variable} ${textRupee.variable}`}>
        <header className="top">
          <a className="wordmark" href="#top">Ironroot</a>
          <Menu />
        </header>

        <main id="top">
          <section className="hero" aria-labelledby="hero-title">
            <picture>
              <source media="(max-width: 560px)" srcSet="/designs/ironroot/hero-tall-830.webp" width={830} height={1872} />
              <Shot className="hero-photo" name="hero" alt="Black hexagonal dumbbells in hard sunlight on a brick red training ground" width={1600} height={1066} sizes="(max-aspect-ratio: 3/2) 150vh, 100vw" eager />
            </picture>
            <h1 id="hero-title">
              <span className="painted"><span>Iron</span><span>root</span></span>
              <span className="hero-line"><span>Lift on iron.</span> <span>Wrestle on clay.</span></span>
            </h1>
            <div className="hero-foot">
              <p>Barbell classes, conditioning and a 9 metre clay wrestling pit, near Rankala Lake in Kolhapur.<span className="hero-more"> First class at 6 am, last one at 8:15 pm.</span></p>
              <a className="button" href="#timetable">Pick a trial time</a>
            </div>
          </section>

          <section id="timetable" className="timetable" aria-labelledby="timetable-title">
            <div className="lead">
              <h2 id="timetable-title">Find your hour</h2>
              <p>The same timetable runs every week. <span className="wide-only">A taller block is a longer class. </span>Choose one to fill in the trial form.</p>
            </div>
            <Timetable />
          </section>

          <section id="classes" className="classes" aria-label="Classes">
            <article className="class-row">
              <div className="class-photo"><Shot name="pair" alt="Two people in teal T-shirts bump fists across a barbell on a chalk-marked rubber floor" width={1600} height={1066} sizes="(max-width: 940px) 100vw, 60vw" /></div>
              <div className="class-text c-basics">
                <h2>Barbell basics</h2>
                <p>Squat, press and deadlift, starting with an empty 10 kg bar. A coach checks every set before you add weight.</p>
                <dl><div><dt>Length</dt><dd>60 min</dd></div><div><dt>Batch</dt><dd>8 people, 1 coach</dd></div><div><dt>For</dt><dd>Anyone new to barbells, 16 and over</dd></div><div><dt>How long</dt><dd>12 classes, then move to Strength</dd></div></dl>
                <ClassTimes type="basics">See Barbell basics times</ClassTimes>
              </div>
            </article>
            <article className="class-row flip">
              <div className="class-photo"><Shot name="squat" alt="A lifter in a black T-shirt squats with a barbell in a bright room with tall windows" width={1600} height={1045} sizes="(max-width: 940px) 100vw, 60vw" /></div>
              <div className="class-text c-strength">
                <h2>Barbell strength</h2>
                <p>A written 8 week plan with your own numbers on it. Two main lifts each day, then rows, lunges and carries.</p>
                <dl><div><dt>Length</dt><dd>75 min</dd></div><div><dt>Batch</dt><dd>10 people, 2 to a rack</dd></div><div><dt>For</dt><dd>Members who finished Basics, or can show us the three lifts</dd></div></dl>
                <ClassTimes type="strength">See Barbell strength times</ClassTimes>
              </div>
            </article>
            <article className="class-wide">
              <Shot name="group" alt="A group in tracksuits and T-shirts warms up with high knees on an outdoor yard in morning sun" width={1600} height={1066} sizes="100vw" />
              <div className="class-text c-conditioning">
                <h2>Conditioning</h2>
                <p>Sleds, ropes, rowers and short runs in the yard. You work in pairs and choose the pace. In heavy rain we stay inside.</p>
                <dl><div><dt>Length</dt><dd>45 min</dd></div><div><dt>Batch</dt><dd>16 people, 2 coaches</dd></div><div><dt>For</dt><dd>All levels</dd></div></dl>
                <ClassTimes type="conditioning">See Conditioning times</ClassTimes>
              </div>
            </article>
          </section>

          <section id="clay-pit" className="clay" aria-labelledby="clay-title">
            <div className="clay-photo"><Shot name="rope" alt="A hand gripping a thick climbing rope, printed in clay red" width={1100} height={913} big={1100} small={700} sizes="(max-width: 940px) 100vw, 45vw" /></div>
            <div className="clay-head">
              <h2 id="clay-title">Red clay, turned by hand every morning</h2>
              <p>Kolhapur learnt to wrestle in talims, on soil like this. Ours is river clay mixed with turmeric, buttermilk and oil, and it is kept soft enough to fall on. You do not need to have wrestled before.</p>
              <ClassTimes type="clay">See Clay wrestling times</ClassTimes>
            </div>
            <div className="clay-facts">
              <dl>
                <div><dt>Pit</dt><dd>9 × 9 m, clay 45 cm deep</dd></div>
                <div><dt>Class</dt><dd>90 min, 12 people, 2 coaches</dd></div>
                <div><dt>Women’s batch</dt><dd>Thursday 10:45 am and Saturday 4:15 pm, coached by women</dd></div>
              </dl>
              <div>
                <h3>Before you step in</h3>
                <ul>
                  <li>Bare feet, washed at the tap by the steps.</li>
                  <li>Fitted T-shirt and shorts or track pants. A langot is welcome under them.</li>
                  <li>Short nails. No rings, chains or kada.</li>
                  <li>An open cut means you watch today and wrestle when it has closed.</li>
                  <li>Shower after class, before you touch a barbell.</li>
                </ul>
              </div>
            </div>
          </section>

          <section id="floor" className="floor" aria-labelledby="floor-title">
            <div className="lead">
              <h2 id="floor-title">What is on the floor</h2>
              <p>One hall of 360 square metres, windows on two sides, and the clay pit across the yard. No more than 40 people are let in at a time.</p>
            </div>
            <p className="slide-hint">Slide the plan sideways to see the clay pit.</p>
            <div className="plan-scroll" role="group" aria-label="Floor plan, scrolls sideways on small screens" tabIndex={0}><Plan /></div>
            <div className="kit">
              <table>
                <caption>Equipment list</caption>
                <tbody>{kit.map(([item, detail]) => <tr key={item}><th scope="row">{item}</th><td>{detail}</td></tr>)}</tbody>
              </table>
              <Shot name="rack" alt="A long rack of dumbbells beside a wall of daylight, with a member training further back" width={1600} height={1066} sizes="(max-width: 940px) 100vw, 50vw" />
            </div>
          </section>

          <section id="first-visit" className="first" aria-labelledby="first-title">
            <div className="first-photo"><Shot name="coach" alt="A coach in a black T-shirt kneels to correct a member’s shoulder position during a push-up" width={1600} height={1212} sizes="(max-width: 940px) 100vw, 50vw" /></div>
            <div className="first-text">
              <h2 id="first-title">Your first visit</h2>
              <p>Come ten minutes early. Tell the coach about any injury or anything you would rather not do. Then you join the class you booked, with a coach beside you for the first few sets.</p>
              <div className="first-cols">
                <div>
                  <h3>Bring</h3>
                  <ul><li>Flat shoes for indoors only</li><li>A T-shirt and track pants or shorts</li><li>A towel and a water bottle</li><li>A padlock, or hire one for ₹20</li></ul>
                </div>
                <div>
                  <h3>Women-only hours</h3>
                  <p>The whole gym, with women coaches and staff.</p>
                  <ul><li>Monday to Friday, 10:30 am to 12:30 pm</li><li>Saturday, 4 pm to 6 pm</li></ul>
                </div>
              </div>
            </div>
          </section>

          <section id="membership" className="membership" aria-labelledby="membership-title">
            <div className="lead">
              <h2 id="membership-title">Membership</h2>
              <p>No joining fee. Students with a college ID pay 15% less. All prices here are samples and include GST.</p>
            </div>
            <table className="prices">
              <thead><tr><th scope="col">Plan</th><th scope="col">1 month</th><th scope="col">3 months</th><th scope="col">12 months</th></tr></thead>
              <tbody>
                {plans.map((p) => (
                  <tr key={p.name}>
                    <th scope="row"><span>{p.name}</span>{p.what}</th>
                    {p.prices.map((price, i) => <td key={price} data-term={["1 month", "3 months", "12 months"][i]}>₹{price}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="rules">
              <div><dt>Freeze</dt><dd>Pause for 7 days or more, up to 30 days a year. On a 12 month plan, up to 60. Tell the desk two days before.</dd></div>
              <div><dt>Cancel a plan</dt><dd>Monthly plans simply end. On longer plans we return the full months you have not used, less 10%.</dd></div>
              <div><dt>Miss a class</dt><dd>Cancel four hours before and it is not counted. After that, the place is used.</dd></div>
              <div><dt>Day pass</dt><dd>₹250 for the open floor on any day, for visitors over 16 with an ID.</dd></div>
            </dl>
            <a className="button" href="#timetable">Pick a trial time</a>
          </section>
        </main>

        <footer id="find-us" className="foot">
          <div className="foot-hours">
            <h2>Open seven days</h2>
            <table>
              <caption>Opening hours</caption>
              <tbody>{hours.map(([d, a, b]) => <tr key={d}><th scope="row">{d}</th><td>{a}</td><td>{b}</td></tr>)}</tbody>
            </table>
          </div>
          <div className="foot-info">
            <div>
              <h3>Find us</h3>
              <address>Ironroot, Old Talim Lane,<br />near Rankala Lake, Kolhapur 416012</address>
              <p>Turn in beside the flour mill and look for the red gate. Parking for 30 two-wheelers and 6 cars.</p>
            </div>
            <div>
              <h3>Talk to us</h3>
              <p><a href="tel:0000000000">00000 00000</a><br /><a href="mailto:hello@example.com">hello@example.com</a></p>
              <p>The desk answers in Marathi, Hindi and English during open hours.</p>
            </div>
          </div>
          <p className="foot-end"><span>Ironroot, strength and wrestling, Kolhapur</span><a href="#top">Back to top</a></p>
        </footer>
      </div>
    </>
  );
}
