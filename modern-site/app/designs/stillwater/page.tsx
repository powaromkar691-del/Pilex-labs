import type { Metadata } from "next";
import localFont from "next/font/local";
import { DesignBar } from "@/components/DesignBar";
import { Menu } from "./Menu";
import { Photo } from "./Photo";
import { EnquiryForm, RoomChooser, StayProvider } from "./Stay";
import "./stillwater.css";

const ysabeau = localFont({ src: "./fonts/ysabeau-office-latin-wght-normal.woff2", weight: "100 900", variable: "--sw-text", display: "swap" });
// The main file has no rupee sign, so this one holds only that character.
const rupee = localFont({ src: "./fonts/ysabeau-office-rupee.woff2", weight: "100 900", variable: "--sw-rupee", display: "swap", adjustFontFallback: false, preload: false });

export const metadata: Metadata = {
  title: { absolute: "Stillwater, a website design by Knotframe" },
  description: "An example website for a small lakeside stay in the Western Ghats, with a room chooser, dates, sample prices and a booking enquiry.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/designs/stillwater/" },
};

const day = [
  {
    photo: "first-light", time: "6:10 am", title: "First light, first boat",
    text: "Tea is on the verandah table from 5:45. The boat leaves the jetty at 6:10, crosses to the far bank and is back by 7:15. It seats twelve. Bring a jacket, even in May.",
  },
  {
    photo: "kingfisher", time: "7:30 am", title: "Kingfishers on the jetty",
    text: "They fish from the posts until the sun is on the water. Binoculars and a bird list are in the hall cupboard. Breakfast starts at 8.",
  },
  {
    photo: "valley-cloud", time: "11:00 am", title: "Up to the ridge",
    text: "Four kilometres there and back, about 90 minutes, with someone from the house. Wear shoes that can get wet. In July we hand out leech socks.",
  },
  {
    photo: "verandah-rain", time: "4:30 pm", title: "Rain, tea, kanda bhaji",
    text: "From June to September it rains most afternoons. Every room has a covered verandah with two chairs, and the tea tray comes to you.",
  },
] as const;

const meals = [
  { name: "Breakfast", time: "8 to 10 am", price: "Included", food: "Pohe, thalipeeth with white butter, eggs, fruit, filter coffee" },
  { name: "Lunch", time: "1 to 2:30 pm", price: "₹450", food: "Rice, amti, two vegetables, bhakri, buttermilk" },
  { name: "Tea", time: "4:30 pm", price: "Included", food: "Chai and something fried" },
  { name: "Dinner", time: "8 to 9:30 pm", price: "₹550", food: "The full thali. Add lake fish or mutton for ₹250" },
];

const routes = [
  { from: "Kolhapur", km: "75 km", time: "2 hours" },
  { from: "Belagavi", km: "95 km", time: "2 hours 30" },
  { from: "Pune", km: "300 km", time: "6 hours 30" },
  { from: "Mumbai", km: "440 km", time: "9 hours" },
];

const seasons = [
  { id: "rain", months: "June to September", text: "Heavy rain, waterfalls on the road up, cloud in the garden. The launch stays in when the wind is up." },
  { id: "clear", months: "October, November", text: "The lake is full, the hills are still green and the sky is clear. Weekends go first." },
  { id: "cold", months: "December to February", text: "Mist on the water until nine. Mornings near 12°C, so there are extra blankets and hot water bottles." },
  { id: "warm", months: "March to May", text: "Warm afternoons, up to 34°C. The water is low and the birds come close to the bank." },
];

const rules = [
  ["Photo ID", "Every adult shows one at check-in. Foreign guests need a passport and visa."],
  ["Advance", "30% holds the room. The rest is paid here, by UPI, card or cash."],
  ["Cancelling", "Free up to 7 days before. After that we keep the first night."],
  ["On the water", "Life jackets for everyone, in every boat. No swimming off the jetty. Under-12s need an adult with them."],
  ["Quiet", "No speakers outdoors. Everything goes quiet at 10 pm."],
  ["Smoking and pets", "Smoke on the verandah, not in the rooms. We can’t take pets: there are two house dogs."],
  ["Power and signal", "Lights and fans run through a power cut, air conditioning doesn’t. Wi-Fi reaches the dining room. Phones work on the jetty."],
];

export default function StillwaterPage() {
  return (
    <>
      <DesignBar name="Stillwater" />
      <div className={`d-stillwater ${ysabeau.variable} ${rupee.variable}`}>
        <StayProvider>
          <header className="sw-head">
            <Menu />
          </header>
          <main>
            <section className="sw-hero" id="top" aria-labelledby="sw-title">
              <div className="sw-hero-photo">
                <Photo name="lake-boat" alt="A wooden launch with a red canopy crossing a dark green lake under monsoon cloud" sizes="100vw" eager />
              </div>
              <div className="sw-hero-text">
                <h1 id="sw-title">Eight rooms on a quiet lake in the Western Ghats</h1>
                <div>
                  <p>Two hours by road from Kolhapur. Breakfast and the morning boat come with the room.</p>
                  <a className="sw-button" href="#rooms">Choose your dates</a>
                </div>
              </div>
            </section>

            <section className="sw-house" aria-labelledby="sw-house-title">
              <h2 id="sw-house-title">A laterite house with forest behind it, water in front of it and one road in.</h2>
              <div>
                <p>There are eight rooms, one kitchen, one launch and two rowing boats. There is no pool and no DJ. People come for the rain, the boat and a long lunch.</p>
                <dl>
                  <div><dt>Check-in</dt><dd>from 1 pm</dd></div>
                  <div><dt>Check-out</dt><dd>by 11 am</dd></div>
                  <div><dt>In the price</dt><dd>breakfast, tea, morning boat</dd></div>
                  <div><dt>Call the house</dt><dd>00000 00000, 9 am to 8 pm</dd></div>
                </dl>
              </div>
            </section>

            <section className="sw-rooms" id="rooms" aria-labelledby="sw-rooms-title">
              <div className="sw-rooms-head">
                <h2 id="sw-rooms-title">Choose a room</h2>
                <p>Put in your dates and the number of guests, and the total works itself out. All prices are samples, before tax.</p>
              </div>
              <RoomChooser />
            </section>

            <section className="sw-day" id="day" aria-labelledby="sw-day-title">
              <h2 id="sw-day-title" className="sw-hidden">A day at the lake</h2>
              {day.map((d) => (
                <article key={d.time} className={`sw-hour sw-hour-${d.photo}`}>
                  <Photo name={d.photo} alt="" sizes="100vw" />
                  <div className="sw-hour-text">
                    <p className="sw-time">{d.time}</p>
                    <div>
                      <h3>{d.title}</h3>
                      <p>{d.text}</p>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <section className="sw-food" id="food" aria-labelledby="sw-food-title">
              <Photo name="dinner-thali" alt="A brass thali with rice and bhakri, ringed by seven small bowls of curries, dal and curd" sizes="(max-width: 1000px) 178vw, 134vh" />
              <div className="sw-food-text">
                <p className="sw-time">8:00 pm</p>
                <h2 id="sw-food-title">Dinner is one thali, cooked for the people staying that night</h2>
                <ul className="sw-meals">
                  {meals.map((m) => (
                    <li key={m.name}>
                      <h3>{m.name}</h3>
                      <p className="sw-meal-when">{m.time}</p>
                      <p className="sw-meal-price">{m.price}</p>
                      <p className="sw-meal-food">{m.food}</p>
                    </li>
                  ))}
                </ul>
                <p className="sw-note">Sample prices per person. Tell us by 4 pm if you want meat or fish. Jain food needs a day’s notice.</p>
              </div>
            </section>

            <section className="sw-reach" id="reach" aria-labelledby="sw-reach-title">
              <div className="sw-reach-top">
                <h2 id="sw-reach-title">Getting here</h2>
                <table>
                  <caption className="sw-hidden">Distance and driving time to Stillwater</caption>
                  <thead className="sw-hidden"><tr><th scope="col">From</th><th scope="col">Distance</th><th scope="col">Time by car</th></tr></thead>
                  <tbody>
                    {routes.map((r) => <tr key={r.from}><th scope="row">{r.from}</th><td>{r.km}</td><td>{r.time}</td></tr>)}
                  </tbody>
                </table>
              </div>
              <div className="sw-reach-notes">
                <div><h3>The last 9 km</h3><p>It’s a single-lane ghat road with sharp bends and fog in the rains. Any car can do it. Plan to arrive before dark.</p></div>
                <div><h3>Fill up early</h3><p>There’s no petrol pump or ATM in the last 30 km. Phone signal drops at the forest gate, so save the map before then.</p></div>
                <div><h3>Without a car</h3><p>Take the overnight train from Mumbai or Pune to Kolhapur. We can send a car to the station for ₹2,800 each way (sample price).</p></div>
              </div>
            </section>

            <section className="sw-year" aria-labelledby="sw-year-title">
              <h2 id="sw-year-title">The lake fills in the rains and drops by summer</h2>
              <div className="sw-level">
                <svg viewBox="0 0 1200 220" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                  <path className="sw-level-water" d="M0 176 C60 170 110 128 200 84 S330 22 420 20 S560 24 640 40 S800 74 900 106 S1090 160 1200 178 V220 H0Z" />
                </svg>
                <ol aria-hidden="true">{["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May"].map((m) => <li key={m}>{m}</li>)}</ol>
              </div>
              <div className="sw-seasons">
                {seasons.map((s) => <div key={s.id} className={`sw-season-${s.id}`}><h3>{s.months}</h3><p>{s.text}</p></div>)}
              </div>
              <p className="sw-note">The water line is a sketch of a usual year, not a measurement.</p>
            </section>

            <section className="sw-rules" id="rules" aria-labelledby="sw-rules-title">
              <h2 id="sw-rules-title">Before you book</h2>
              <dl>{rules.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
            </section>

            <section className="sw-enquire" id="enquire" aria-labelledby="sw-enquire-title">
              <div>
                <h2 id="sw-enquire-title">Ask for your dates</h2>
                <p>We check the book and call you back the same day, between 9 am and 8 pm. Nothing is charged until you say yes.</p>
              </div>
              <EnquiryForm />
            </section>
          </main>
          <footer className="sw-foot">
            <p className="sw-foot-name">Stillwater</p>
            <div>
              <p>Eight rooms by the lake<br />Western Ghats, Maharashtra</p>
              <p>00000 00000, 9 am to 8 pm<br />hello@example.com</p>
              <nav aria-label="Footer">
                <a href="#rooms">Rooms</a><a href="#day">The day</a><a href="#food">Food</a><a href="#reach">Getting here</a><a href="#rules">House rules</a><a href="#enquire">Enquire</a>
              </nav>
            </div>
            <p className="sw-foot-note">We send the exact map pin once your room is confirmed.</p>
          </footer>
        </StayProvider>
      </div>
    </>
  );
}
