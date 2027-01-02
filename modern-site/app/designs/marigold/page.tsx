import type { Metadata } from "next";
import localFont from "next/font/local";
import { DesignBar } from "@/components/DesignBar";
import { CakeWords } from "./CakeWords";
import { ChooseFlavour } from "./ChooseFlavour";
import { OrderCake } from "./OrderCake";
import { OvenDay } from "./OvenDay";
import { EggMark, Pic } from "./Pic";
import { rupees } from "./menu";
import "./marigold.css";

const arima = localFont({ src: "./fonts/arima.woff2", weight: "100 700", variable: "--mg-arima", display: "swap", fallback: ["Georgia", "serif"] });
const hind = localFont({ src: [{ path: "./fonts/hind-400.woff2", weight: "400" }, { path: "./fonts/hind-600.woff2", weight: "600" }], variable: "--mg-hind", display: "swap", fallback: ["system-ui", "sans-serif"] });
const rupee = localFont({ src: [{ path: "./fonts/hind-rupee-400.woff2", weight: "400" }, { path: "./fonts/hind-rupee-600.woff2", weight: "600" }], variable: "--mg-rupee", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+20B9" }] });
const marathi = localFont({ src: "./fonts/hind-marathi-600.woff2", weight: "400 700", variable: "--mg-marathi", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0900-097F, U+200C-200D, U+25CC" }] });

export const metadata: Metadata = {
  title: { absolute: "Marigold Bakehouse, a website design by Knotframe" },
  description: "An example website for a bakery and cake shop, with a cake order form that writes your message on the cake as you type, oven times for the day, prices, ingredients and delivery.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/designs/marigold/" },
};

const goods: { name: string; size: string; price: number; egg: "no" | "yes" | "choice"; milk: boolean; nuts: string; keeps: string }[] = [
  { name: "Ladi pav", size: "12 pieces", price: 45, egg: "no", milk: false, nuts: "No", keeps: "Same day. Next morning, toast it." },
  { name: "Milk bread", size: "400 g", price: 50, egg: "no", milk: true, nuts: "No", keeps: "3 days in its bag, not in the fridge" },
  { name: "Whole wheat bread", size: "400 g", price: 60, egg: "no", milk: false, nuts: "No", keeps: "3 days in its bag" },
  { name: "Butter croissant", size: "1 piece", price: 90, egg: "yes", milk: true, nuts: "No", keeps: "Same day. 4 minutes in a hot oven." },
  { name: "Khari", size: "200 g", price: 70, egg: "no", milk: true, nuts: "No", keeps: "15 days in a tight tin" },
  { name: "Nankhatai", size: "250 g", price: 160, egg: "no", milk: true, nuts: "Almond", keeps: "20 days in a tight tin" },
  { name: "Chocolate chip biscuits", size: "6 pieces", price: 180, egg: "yes", milk: true, nuts: "No", keeps: "5 days in a tight tin" },
  { name: "Cream cakes", size: "From ½ kg", price: 410, egg: "choice", milk: true, nuts: "Pista cake only", keeps: "2 days in the fridge. Take out 20 minutes before cutting." },
];
const eggWords = { no: "Eggless", yes: "Contains egg", choice: "Egg or eggless" };

const tiers = [
  { name: "2 tiers, 5 kg", serves: "45 to 50 people", price: 7500 },
  { name: "3 tiers, 8 kg", serves: "75 to 80 people", price: 12800 },
  { name: "4 tiers, 12 kg", serves: "110 to 120 people", price: 20400 },
];

export default function Page() {
  return (
    <>
      <DesignBar name="Marigold Bakehouse" />
      <div className={`d-marigold ${arima.variable} ${hind.variable} ${rupee.variable} ${marathi.variable}`} id="top">
        <a className="skip" href="#order">Skip to the cake order</a>
        <div className="hero">
          <header className="top">
            <a className="brand" href="#top">Marigold Bakehouse</a>
            <nav aria-label="Main">
              <a href="#day">Oven times</a>
              <a href="#cakes">Cakes</a>
              <a href="#bread">Bread</a>
              <a href="#visit">Visit</a>
            </nav>
          </header>
          <div className="hero-text">
            <h1>Say it in icing</h1>
            <div>
              <p>Cakes to order in Kolhapur, egg or eggless, with your words written on top. Warm pav from 6:30 every morning but Monday.</p>
              <a className="btn btn-gold" href="#order">Order a cake</a>
            </div>
          </div>
          <div className="stage">
            <Pic eager name="mango-cake" w={1600} h={1200} widths={[1600, 800]} sizes="(max-width: 900px) 150vw, (max-width: 1520px) 100vw, 1520px" alt="A round mango cake with a shining orange glaze, strawberries and chocolate pieces. Happy birthday Aai is written on it in chocolate. An orange flower lies behind it on blue boards." />
            <CakeWords piped message="Happy birthday Aai" icing="dark" view="0 -165.42 1000 750" />
          </div>
        </div>

        <main>
          <section id="order" className="order" aria-labelledby="order-title">
            <div className="order-intro">
              <h2 id="order-title">Order a cake for a date</h2>
              <p>Type the words and see them on the cake. All prices on this page are samples.</p>
            </div>
            <OrderCake />
          </section>

          <section id="day" className="day" aria-label="Oven times"><OvenDay /></section>

          <section id="cakes" className="cakes" aria-label="Cakes">
            <article className="drip">
              <Pic name="chocolate-drip" w={1600} h={1238} widths={[1600, 800]} sizes="(max-width: 800px) 100vw, 66vw" alt="A tall vanilla cream cake with dark chocolate running down the sides and chopped chocolate on top" />
              <div className="cake-text">
                <h2>Chocolate drip</h2>
                <p>Three layers of cocoa sponge, vanilla cream outside, 54% chocolate poured over while it is still warm. Chopped by hand on top.</p>
                <dl>
                  <div><dt>1 kg, serves 8 to 10</dt><dd>{rupees(850)}</dd></div>
                  <div><dt>2 kg, serves 16 to 20</dt><dd>{rupees(1700)}</dd></div>
                </dl>
                <p className="egg"><EggMark egg={false} />Eggless at the same price</p>
                <ChooseFlavour flavour="chocolate">Order the chocolate cake</ChooseFlavour>
              </div>
            </article>

            <article className="berry">
              <Pic name="strawberry-cake" w={1600} h={1109} widths={[1600, 800]} sizes="(max-width: 800px) 100vw, 80vw" alt="A strawberry cake with a ring of halved berries, set cream and a red strawberry top" />
              <div className="cake-text">
                <h2>Strawberry, while it lasts</h2>
                <p>The berries come down from Mahabaleshwar between December and March. In those months we cut them fresh that morning.</p>
                <dl>
                  <div><dt>½ kg, serves 4 to 5</dt><dd>{rupees(520)}</dd></div>
                  <div><dt>1 kg, serves 8 to 10</dt><dd>{rupees(950)}</dd></div>
                </dl>
                <p className="egg"><EggMark egg={false} />Eggless at the same price</p>
                <ChooseFlavour flavour="strawberry">Order the strawberry cake</ChooseFlavour>
              </div>
            </article>

            <article className="wedding">
              <Pic name="wedding" w={1200} h={1770} widths={[1200, 600]} sizes="(max-width: 800px) 100vw, 42vw" alt="A four tier white wedding cake with peonies, strawberries and blueberries on a table outdoors" />
              <div className="cake-text">
                <h2>Weddings, sakharpuda and big birthdays</h2>
                <p>Tell us 10 days before. We bake each tier separately, drive it to the hall and build it there, at least two hours before guests arrive.</p>
                <dl>
                  {tiers.map((t) => <div key={t.name}><dt>{t.name}<small>{t.serves}</small></dt><dd>{rupees(t.price)}</dd></div>)}
                </dl>
                <p>Every tier can be a different flavour, and any tier can be eggless. A tasting box of five flavours is {rupees(400)}, taken off the bill when you order.</p>
                <a className="btn btn-gold" href="mailto:hello@example.com?subject=A%20tiered%20cake">Email us about a tiered cake</a>
              </div>
            </article>
          </section>

          <section id="bread" className="bread" aria-labelledby="bread-title">
            <div className="bread-head">
              <Pic name="milk-bread" w={1400} h={1174} widths={[1400, 700]} sizes="(max-width: 800px) 100vw, 50vw" alt="A sliced loaf of soft white milk bread with a golden crust" />
              <div>
                <h2 id="bread-title">Bread and biscuits, and what is in them</h2>
                <p>Milk bread is cut 12 mm thick, or 18 mm if you ask, which is what you want under misal.</p>
                <Pic name="misal" w={1200} h={857} widths={[1200, 600]} sizes="(max-width: 800px) 100vw, 40vw" alt="A bowl of misal with onion, lemon and red rassa, served with slices of white bread" />
              </div>
            </div>
            <table>
              <caption className="sr">Prices, ingredients people ask about, and how long each item keeps</caption>
              <thead><tr><th scope="col">Item</th><th scope="col">Sample price</th><th scope="col">Egg</th><th scope="col">Wheat</th><th scope="col">Milk</th><th scope="col">Nuts</th><th scope="col">How long it keeps</th></tr></thead>
              <tbody>
                {goods.map((g) => (
                  <tr key={g.name}>
                    <th scope="row">{g.name}<small>{g.size}</small></th>
                    <td data-l="Price">{rupees(g.price)}</td>
                    <td data-l="Egg">{g.egg === "choice" && <EggMark egg />}<EggMark egg={g.egg === "yes"} />{eggWords[g.egg]}</td>
                    <td data-l="Wheat">Yes</td>
                    <td data-l="Milk">{g.milk ? "Yes" : "No"}</td>
                    <td data-l="Nuts">{g.nuts}</td>
                    <td data-l="Keeps">{g.keeps}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="allergy">Everything is baked in one kitchen that uses wheat, milk, egg, almond and pista. Eggless cakes have their own tins and whisks. If an allergy is serious, please tell us before you order.</p>
          </section>

          <section id="visit" className="visit" aria-labelledby="visit-title">
            <h2 id="visit-title">Collecting, delivery and the ride home</h2>
            <div className="visit-grid">
              <div>
                <h3>The shop</h3>
                <p>Your shop address, Kolhapur. Add a landmark and where to park here.</p>
                <table>
                  <tbody>
                    <tr><th scope="row">Tuesday to Sunday</th><td>6:30 am to 9 pm</td></tr>
                    <tr><th scope="row">Monday</th><td>Closed</td></tr>
                    <tr><th scope="row">Cake collection</th><td>11 am to 1 pm<br />4 to 8:30 pm</td></tr>
                  </tbody>
                </table>
                <p><a href="tel:0000000000">00000 00000</a><br /><a href="mailto:hello@example.com">hello@example.com</a></p>
              </div>
              <div>
                <h3>Delivery</h3>
                <table>
                  <tbody>
                    <tr><th scope="row">Within 6 km: Rajarampuri, Tarabai Park, Rankala, Kasaba Bawada</th><td>{rupees(80)}</td></tr>
                    <tr><th scope="row">Ichalkaranji, Kagal, Jaysingpur. Cakes of 2 kg and more</th><td>{rupees(350)}</td></tr>
                    <tr><th scope="row">Tiered cakes, city halls</th><td>Included</td></tr>
                  </tbody>
                </table>
                <p>Cakes go by car, never by scooter. Bread is not delivered.</p>
              </div>
              <div>
                <h3>Getting it home whole</h3>
                <p>Put the box flat on the car floor. A seat slopes, and so will the cake.</p>
                <p>In April and May, keep the AC on and go straight home. Cream holds for about 40 minutes in that heat.</p>
                <p>Changed your mind? Tell us 24 hours before and you pay nothing.</p>
              </div>
            </div>
          </section>
        </main>

        <footer className="foot">
          <p className="foot-name">Marigold Bakehouse</p>
          <p>Cake shop and bakery, Kolhapur</p>
          <a className="btn btn-dark" href="#order">Order a cake</a>
        </footer>
      </div>
    </>
  );
}
