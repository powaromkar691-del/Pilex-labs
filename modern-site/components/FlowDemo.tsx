"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const flows = [
  { name: "New enquiry", steps: [["When", "Someone fills in the form on your website"], ["Then", "Their details are saved as a lead"], ["Then", "The right person on your team is told"]] },
  { name: "Low stock", steps: [["When", "A product drops below its reorder level"], ["Then", "An alert goes to whoever buys stock"], ["Then", "A draft purchase order is ready to check"]] },
  { name: "New order", steps: [["When", "A customer places an order"], ["Then", "Stock is updated"], ["Then", "A packing task is created for the team"]] },
] as const;

/** Pick a situation and watch it run. Nothing leaves the page. */
export function FlowDemo() {
  const still = useReducedMotion();
  const [active, setActive] = useState(0);
  const [done, setDone] = useState(0);
  const [run, setRun] = useState(0);
  const flow = flows[active];

  useEffect(() => {
    if (still) { setDone(3); return; }
    setDone(0);
    const timers = [1, 2, 3].map((n) => setTimeout(() => setDone(n), 350 + (n - 1) * 850));
    return () => timers.forEach(clearTimeout);
  }, [active, run, still]);

  return (
    <div className="flow" data-cord="peacock">
      <div className="flow-tabs" role="group" aria-label="Example automations">{flows.map((f, i) => <button key={f.name} type="button" aria-pressed={active === i} onClick={() => setActive(i)}>{f.name}</button>)}</div>
      <ol>
        <motion.span className="flow-cord" aria-hidden="true" initial={false} animate={{ scaleY: done === 0 ? 0 : (done - 1) / 2 }} transition={{ duration: still || done === 0 ? 0 : 0.7, ease: [0.4, 0, 0.2, 1] }} />
        {flow.steps.map(([word, text], i) => <li key={text} className={done > i ? "is-done" : undefined}><b>{word}</b><span>{text}</span></li>)}
      </ol>
      <div className="flow-foot"><button type="button" className="button-quiet" onClick={() => setRun((n) => n + 1)}>Run it again</button><p>An illustration. No messages are sent.</p></div>
    </div>
  );
}
