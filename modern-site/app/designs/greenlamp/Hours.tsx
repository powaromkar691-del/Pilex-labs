"use client";
import { clock, HOURS, shopState, useNow, weekday } from "./time";

const START = 360, SPAN = 1200; // the strip runs from 6 am to 2 am
const at = (m: number) => `${((m - START) / SPAN) * 100}%`;
const week = [1, 2, 3, 4, 5, 6, 0];

export function Hours() {
  const now = useNow();
  const state = now && shopState(now);
  const today = state ? weekday(state.shopDay) : -1;
  return (
    <div className="week">
      <div className="key" aria-hidden="true"><span><i className="k-shop" />Shop open</span><span><i className="k-van" />Shop open and delivering</span></div>
      <table>
        <caption>Sample opening hours, India time</caption>
        <thead><tr><th scope="col">Day</th><td className="strip" aria-hidden="true"><div className="scale">{[480, 720, 960, 1200, 1440].map((m) => <span key={m} style={{ left: at(m) }}>{clock(m)}</span>)}</div></td><th scope="col">Shop</th><th scope="col">Delivery</th></tr></thead>
        <tbody>
          {week.map((d) => {
            const h = HOURS[d], isToday = d === today;
            return (
              <tr key={d} className={isToday ? "today" : undefined}>
                <th scope="row">{h.day}{isToday && <span className="hide">, today</span>}</th>
                <td className="strip" aria-hidden="true">
                  <div className="bar">
                    <i className="door" style={{ left: at(h.open), right: `calc(100% - ${at(h.close)})` }} />
                    <i className="van" style={{ left: at(h.from), right: `calc(100% - ${at(h.to)})` }} />
                    {isToday && state && state.at >= START && state.at <= START + SPAN && <b style={{ left: at(state.at) }}><span>Now</span></b>}
                  </div>
                </td>
                <td>{clock(h.open)} to {clock(h.close)}</td>
                <td>{clock(h.from)} to {clock(h.to)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
