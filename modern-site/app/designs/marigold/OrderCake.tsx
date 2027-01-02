"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CakeWords } from "./CakeWords";
import { EggMark } from "./Pic";
import { DELIVERY, HOUR, LETTERS, cakePrice, flavours, isMonday, kolhapurNow, rupees, sizes, slots, type Flavour } from "./menu";

const DIR = "/designs/marigold/";
const DAY = 24 * HOUR;
const samples = ["Happy birthday Aai", "Congratulations Rohan", "आईला खूप प्रेम"];
const key = (d: Date) => d.toISOString().slice(0, 10);
const fromKey = (k: string) => new Date(`${k}T00:00:00Z`);
const say = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-IN", { ...o, timeZone: "UTC" });
const longDay = (d: Date) => say(d, { weekday: "long", day: "numeric", month: "long" });

export function OrderCake() {
  const [message, setMessage] = useState(samples[0]);
  const [flavour, setFlavour] = useState<Flavour>("mango");
  const [kg, setKg] = useState(1);
  const [egg, setEgg] = useState(false);
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [bring, setBring] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [problem, setProblem] = useState("");
  const [written, setWritten] = useState("");
  const [copied, setCopied] = useState("");
  const result = useRef<HTMLDivElement>(null);
  const when = useRef<HTMLFieldSetElement>(null);

  useEffect(() => {
    setNow(kolhapurNow());
    const pick = (e: Event) => setFlavour((e as CustomEvent<Flavour>).detail);
    window.addEventListener("marigold:flavour", pick);
    return () => window.removeEventListener("marigold:flavour", pick);
  }, []);

  const f = flavours.find((x) => x.id === flavour)!;
  const size = sizes.find((x) => x.kg === kg)!;
  const price = cakePrice(f.perKg, kg);
  const total = price + (bring ? DELIVERY : 0);

  const ready = (d: Date, start: number) => !!now && !isMonday(d) && d.getTime() + start * HOUR - now.getTime() >= size.notice * HOUR;
  const dayState = (d: Date) => (isMonday(d) ? "Closed" : ready(d, slots[slots.length - 1].start) ? "" : "Too soon");

  const days = useMemo(() => {
    if (!now) return [];
    const today = fromKey(key(now)).getTime();
    return Array.from({ length: 12 }, (_, i) => new Date(today + i * DAY));
  }, [now]);
  const first = days.find((d) => !dayState(d));
  const firstSlot = first && slots.find((s) => ready(first, s.start));
  const chosen = day ? fromKey(day) : null;
  const dayProblem = chosen && now ? dayState(chosen) : "";
  const slotOk = !!chosen && !dayProblem && slots.some((s) => s.id === slot && ready(chosen, s.start));
  const words = message.trim();

  const change = () => { setProblem(""); setWritten(""); setCopied(""); };

  function write(e: React.FormEvent) {
    e.preventDefault();
    setCopied("");
    if (!chosen || dayProblem || !slotOk) {
      setWritten("");
      setProblem(!chosen ? "Choose the day you need the cake." : dayProblem === "Closed" ? "We are closed on Mondays. Choose another day." : dayProblem ? `A ${size.label} cake needs ${size.notice} hours. Choose a later day.` : "Choose a time on that day.");
      when.current?.scrollIntoView({ block: "center" });
      when.current?.querySelector<HTMLElement>("input:not(:disabled)")?.focus({ preventScroll: true });
      return;
    }
    const time = slots.find((s) => s.id === slot)!.label;
    setProblem("");
    setWritten([
      `${size.label} ${f.name} cake, ${egg ? "with egg" : "eggless"}, for ${size.serves} people.`,
      words ? `Write on it: "${words}"` : "Nothing written on it.",
      `${bring ? "Deliver" : "I will collect it"} on ${longDay(chosen)}, ${time}.`,
      `Sample total: ${rupees(total)}${bring ? ", delivery included" : ""}.`,
    ].join("\n"));
    requestAnimationFrame(() => result.current?.focus());
  }

  async function copy() {
    try { await navigator.clipboard.writeText(written); setCopied("Copied. You can paste it anywhere."); }
    catch { setCopied("Your browser did not allow copying. Select the words above instead."); }
  }

  return (
    <div className="order-grid">
      <div className="order-cake">
        <div className="preview" role="img" aria-label={`Preview: ${f.name} cake${words ? ` with "${words}" written on it` : " with nothing written on it"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`${DIR}preview-mango-1200.webp`} width={1200} height={835} alt="" loading="lazy" decoding="async" />
          {flavour !== "mango" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={flavour} className="glaze" src={`${DIR}glaze-${flavour}.webp`} width={1200} height={835} alt="" />
          )}
          {words && <CakeWords message={message} icing={f.icing} view="195.83 25 804.17 559.58" />}
        </div>
        <div className="receipt" aria-live="polite">
          <dl>
            <div><dt>{size.label} {f.name}<small><EggMark egg={egg} />{egg ? "Contains egg" : "Eggless"}, serves {size.serves}, {size.across} across</small></dt><dd>{rupees(price)}</dd></div>
            <div><dt>Writing on the cake</dt><dd>Free</dd></div>
            {bring && <div><dt>Delivery within 6 km</dt><dd>{rupees(DELIVERY)}</dd></div>}
            <div className="sum"><dt>Sample total</dt><dd>{rupees(total)}</dd></div>
          </dl>
          <p>The glaze and the words follow your choices. Fruit and chocolate on top change with the season.</p>
        </div>
      </div>

      <form className="order-form" onSubmit={write} onChange={change} noValidate>
        <div className="field">
          <label className="q" htmlFor="mg-words">What should we write?</label>
          <input id="mg-words" type="text" value={message} maxLength={LETTERS} autoComplete="off" onChange={(e) => setMessage(e.target.value)} aria-describedby="mg-words-help" />
          <p id="mg-words-help" className="help">{words ? `${LETTERS - message.length} letters left.` : "Left blank, we leave the cake plain."} English or Marathi.</p>
          <div className="tries" role="group" aria-label="Try a message">
            {samples.map((s) => <button key={s} type="button" aria-pressed={s === message} lang={/[\u0900-\u097f]/.test(s) ? "mr" : undefined} onClick={() => { setMessage(s); change(); }}>{s}</button>)}
          </div>
        </div>

        <fieldset className="field">
          <legend className="q">Which flavour?</legend>
          <div className="flavours">
            {flavours.map((x) => (
              <label key={x.id} className={`flavour f-${x.id}`}>
                <input type="radio" name="flavour" value={x.id} checked={flavour === x.id} onChange={() => setFlavour(x.id)} />
                <span className="swatch" aria-hidden="true" />
                <span className="fname">{x.name}</span>
                <span className="fprice">{rupees(x.perKg)} a kg</span>
              </label>
            ))}
          </div>
          <p className="help">{f.note}</p>
        </fieldset>

        <fieldset className="field">
          <legend className="q">How many people?</legend>
          <div className="sizes">
            {sizes.map((x) => (
              <label key={x.kg}>
                <input type="radio" name="size" value={x.kg} checked={kg === x.kg} onChange={() => setKg(x.kg)} />
                <span><b>{x.serves}</b><small>{x.label}</small></span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend className="q">Egg or eggless?</legend>
          <div className="pair">
            <label><input type="radio" name="egg" checked={!egg} onChange={() => setEgg(false)} /><span><EggMark egg={false} /><b>Eggless</b><small>Made with curd. Same price.</small></span></label>
            <label><input type="radio" name="egg" checked={egg} onChange={() => setEgg(true)} /><span><EggMark egg /><b>With egg</b><small>A lighter, taller sponge.</small></span></label>
          </div>
        </fieldset>

        <fieldset className="field" ref={when} aria-describedby="mg-notice">
          <legend className="q">When do you need it?</legend>
          <p id="mg-notice" className="help">A {size.label} cake needs {size.notice} hours. {first && firstSlot ? `The earliest is ${longDay(first)}, ${firstSlot.label}.` : ""}</p>
          <div className="days">
            {days.map((d) => {
              const state = dayState(d);
              return (
                <label key={key(d)}>
                  <input type="radio" name="day" value={key(d)} checked={day === key(d)} disabled={!!state} onChange={() => { setDay(key(d)); setSlot(""); }} />
                  <span><small>{say(d, { weekday: "short" })}</small><b>{d.getUTCDate()}</b><small>{state || say(d, { month: "short" })}</small></span>
                </label>
              );
            })}
          </div>
          <label className="later">A later date
            <input type="date" min={first ? key(first) : undefined} value={days.some((d) => key(d) === day) ? "" : day} onChange={(e) => { setDay(e.target.value); setSlot(""); }} />
          </label>
          {chosen && !dayProblem && (
            <div className="slots" role="radiogroup" aria-label={`Time on ${longDay(chosen)}`}>
              {slots.map((s) => (
                <label key={s.id}><input type="radio" name="slot" value={s.id} checked={slot === s.id} disabled={!ready(chosen, s.start)} onChange={() => setSlot(s.id)} /><span>{s.label}</span></label>
              ))}
            </div>
          )}
          {chosen && dayProblem && <p className="problem">{dayProblem === "Closed" ? "We are closed on Mondays. Choose another day." : `That is too soon for a ${size.label} cake.`}</p>}
        </fieldset>

        <fieldset className="field">
          <legend className="q">Collect it, or have it brought?</legend>
          <div className="pair">
            <label><input type="radio" name="how" checked={!bring} onChange={() => setBring(false)} /><span><b>I will collect it</b><small>From the shop. Free.</small></span></label>
            <label><input type="radio" name="how" checked={bring} onChange={() => setBring(true)} /><span><b>Bring it to me</b><small>Within 6 km, {rupees(DELIVERY)}.</small></span></label>
          </div>
        </fieldset>

        <p className="problem" role="alert">{problem}</p>
        <button className="btn btn-dark" type="submit">Write my order</button>
        {written && (
          <div className="written" ref={result} tabIndex={-1} role="status">
            <p className="written-text">{written}</p>
            <p>This is an example design, so nothing was sent to a shop.</p>
            <button className="btn btn-line" type="button" onClick={copy}>Copy the order</button>
            {copied && <p role="status">{copied}</p>}
          </div>
        )}
      </form>
    </div>
  );
}
