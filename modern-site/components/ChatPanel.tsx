"use client";

import Link from "next/link";
import { ArrowUp, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { answer, greet, isPrivate, run, written, type Intent, type Memory, type Reply, type Written } from "@/lib/chat";
import { langs, words } from "@/lib/chat-text";
import { product, products } from "@/lib/products";
import { CHAT } from "@/lib/site";

/** `hidden`: holds a phone number or email address, so it is never sent to the AI. */
type Exchange = { id: number; question?: string; reply?: Reply; hidden?: boolean };

/** The conversation so far, as the AI side wants it. */
const said = (turns: Exchange[]) => turns.filter((t) => !t.hidden).flatMap(({ question, reply }) => [
  ...(question ? [{ from: "visitor", text: question }] : []),
  ...(reply ? [{ from: "guide", text: [...reply.text, ...(reply.list ?? []), ...(reply.products ? [`(Showed: ${reply.products.map((slug) => product(slug).name).join(", ")})`] : [])].join("\n").slice(0, 700) }] : []),
]).slice(-12);

export function ChatPanel({ open, page, onClose }: { open: boolean; page?: string; onClose: () => void }) {
  const onPage = products.some((p) => p.slug === page) ? page : undefined;
  const [turns, setTurns] = useState<Exchange[]>([]);
  const [memory, setMemory] = useState<Memory>({ lang: "en" });
  const [draft, setDraft] = useState("");
  const busy = useRef(false);
  // Set when the AI side is switched off, at its limit or out of reach. The built-in answers carry on.
  const aiOff = useRef(false);
  const panel = useRef<HTMLElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const last = useRef<HTMLDivElement>(null);
  const w = words[memory.lang];
  const shown: Exchange[] = turns.length ? turns : [{ id: 0, reply: greet({ ...memory, about: onPage }) }];
  const waiting = !shown[shown.length - 1].reply;

  // The product on the page is what "how much is it?" means, until another one comes up.
  useEffect(() => { if (onPage) setMemory((before) => ({ ...before, about: onPage })); }, [onPage]);

  useEffect(() => {
    if (!open) return;
    const small = window.matchMedia("(max-width: 599px)");
    const root = document.documentElement;
    // On phones the chat covers the page, so the page behind it is switched off.
    const cover = () => {
      root.classList.toggle("chat-covers", small.matches);
      for (const part of document.querySelectorAll<HTMLElement>(".site > :not(.chat)")) part.inert = small.matches;
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape" && (small.matches || panel.current?.contains(document.activeElement))) onClose(); };
    cover();
    // Typing straight away is handy with a keyboard; on a phone it would hide the suggestions.
    (window.matchMedia("(hover: hover)").matches && !small.matches ? input.current : panel.current)?.focus({ preventScroll: true });
    small.addEventListener("change", cover);
    window.addEventListener("keydown", key);
    return () => {
      root.classList.remove("chat-covers");
      for (const part of document.querySelectorAll<HTMLElement>(".site > :not(.chat)")) part.inert = false;
      small.removeEventListener("change", cover);
      window.removeEventListener("keydown", key);
    };
    // onClose only sets state, so it never needs to restart this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Start each answer at its question, so long answers are read from the top.
  useEffect(() => {
    if (turns.length && log.current && last.current) log.current.scrollTop = last.current.offsetTop - 16;
  }, [turns]);

  const add = (exchange: Omit<Exchange, "id">) => setTurns([...shown, { ...exchange, id: shown[shown.length - 1].id + 1 }]);

  /** Asks the AI side. Undefined means: use the built-in answer. */
  const askAI = async (before: Exchange[], question: string): Promise<Written | undefined> => {
    try {
      const response = await fetch(CHAT, {
        method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(16000),
        body: JSON.stringify({ said: said([...before, { id: 0, question }]), page: onPage }),
      });
      if (response.ok) {
        const reply = await response.json();
        return Array.isArray(reply?.paragraphs) && reply.paragraphs.length && Array.isArray(reply.products) && Array.isArray(reply.next) ? reply : undefined;
      }
      if (response.status !== 502) aiOff.current = true;
    } catch {
      aiOff.current = true;
    }
  };

  const ask = async (typed: string) => {
    const question = typed.trim().slice(0, 300);
    if (!question || busy.current) return;
    setDraft("");
    const own = answer(question, memory);
    const hidden = isPrivate(question);
    if (hidden || aiOff.current) {
      setMemory(own.memory);
      return add({ question, reply: own.reply, hidden });
    }
    busy.current = true;
    const id = shown[shown.length - 1].id + 1;
    setTurns([...shown, { id, question }]);
    const ai = await askAI(shown, question);
    const result = ai ? written(ai, own.memory, question) : own;
    setMemory(result.memory);
    setTurns((now) => now.map((t) => (t.id === id ? { ...t, reply: result.reply } : t)));
    busy.current = false;
  };
  const tap = (label: string, does: Intent) => {
    if (busy.current) return;
    const result = run(does, memory);
    setMemory(result.memory);
    add({ question: label, reply: result.reply });
    panel.current?.focus({ preventScroll: true });
  };
  const speak = (lang: Memory["lang"], label: string) => {
    if (busy.current || lang === memory.lang) return;
    if (!turns.length) return setMemory({ ...memory, lang });
    const result = answer(label, memory);
    setMemory(result.memory);
    add({ reply: result.reply });
  };
  // A followed link should show its page: on phones that means closing the chat.
  const follow = () => { if (window.matchMedia("(max-width: 599px)").matches) onClose(); };

  return (
    <section ref={panel} className="chat paper" role="dialog" aria-labelledby="chat-title" lang={memory.lang} tabIndex={-1} hidden={!open}>
      <header className="chat-head">
        <div><h2 id="chat-title">{w.title}</h2><p>{w.subtitle}</p></div>
        <button type="button" className="icon-button" onClick={onClose} aria-label={w.close}><X size={24} aria-hidden="true" /></button>
      </header>
      <div className="chat-cords" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <div className="chat-langs" role="group" aria-label={w.langs}>
        {langs.map(({ id, label }) => <button key={id} type="button" lang={id} aria-pressed={memory.lang === id} onClick={() => speak(id, label)}>{label}</button>)}
      </div>
      <div ref={log} className="chat-log" role="log" aria-label={w.log} aria-busy={waiting} tabIndex={0}>
        {shown.map(({ id, question, reply }, index) => {
          const newest = index === shown.length - 1;
          const own = words[reply?.lang ?? memory.lang];
          return (
            <div key={id} ref={newest ? last : undefined} className="chat-turn" lang={reply?.lang ?? memory.lang}>
              {question ? <p className="chat-you"><span className="sr-only">{own.you} </span>{question}</p> : null}
              {!reply ? <p className="chat-writing"><span className="sr-only">{w.thinking}</span><i /><i /><i /></p> : <>
                <div className="chat-reply">
                  {reply.text.map((line, i) => <p key={i}>{line}</p>)}
                  {reply.list ? <ul>{reply.list.map((line) => <li key={line}>{line}</li>)}</ul> : null}
                  {reply.products ? <div className="chat-products">{reply.products.map((slug) => {
                    const p = product(slug);
                    return <Link key={slug} href={"/products/" + slug} onClick={follow}><b>{p.name}</b><span>{own.from(p.price)}</span></Link>;
                  })}</div> : null}
                  {reply.links?.map((link) => <Link key={link.href} className="link" href={link.href} onClick={follow}>{link.label}</Link>)}
                  {reply.whatsapp ? <a className="button" href={reply.whatsapp} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> {own.whatsapp}</a> : null}
                </div>
                {newest && reply.chips?.length ? <div className="chat-chips">{reply.chips.map((chip) => <button key={chip.label} type="button" onClick={() => tap(chip.label, chip.does)}>{chip.label}</button>)}</div> : null}
              </>}
            </div>
          );
        })}
      </div>
      <form className="chat-form" onSubmit={(event) => { event.preventDefault(); void ask(draft); }}>
        <input ref={input} value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={300} aria-label={w.placeholder} placeholder={w.placeholder} autoComplete="off" enterKeyHint="send" />
        <button type="submit" aria-label={w.send} aria-disabled={waiting}><ArrowUp size={22} aria-hidden="true" /></button>
      </form>
    </section>
  );
}
