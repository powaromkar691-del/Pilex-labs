"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Boxes, CarFront, Users } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

const modules = [
  {
    id: "inventory", label: "Inventory", title: "Know what is moving.", metric: "1,248", metricLabel: "product records", icon: Boxes, cord: "marigold",
    columns: ["Product", "In stock", "Reorder at"],
    rows: [["Brake pad set", "6", "10", 0.6, true], ["Air filter", "4", "8", 0.5, true], ["Engine oil 5W-30", "24", "12", 1, false], ["Ceramic coating kit", "18", "8", 1, false]],
  },
  {
    id: "crm", label: "Customers", title: "Keep every enquiry in view.", metric: "36", metricLabel: "open enquiries", icon: Users, cord: "madder",
    columns: ["Contact", "Stage", "Next action"],
    rows: [["Mehta Retail", "New", "Call today", 0.25, true], ["Studio Serein", "Qualified", "Share proposal", 0.5, false], ["Patil Distributors", "Proposal", "Follow up tomorrow", 0.75, false], ["Joshi & Sons", "Won", "Plan handover", 1, false]],
  },
  {
    id: "service", label: "Service jobs", title: "Every job has a next step.", metric: "18", metricLabel: "open job cards", icon: CarFront, cord: "peacock",
    columns: ["Vehicle", "Status", "Due"],
    rows: [["Hyundai Creta", "Awaiting parts", "1:00 PM", 0.4, true], ["Honda City", "In progress", "11:30 AM", 0.7, false], ["Tata Nexon", "Received", "3:15 PM", 0.15, false], ["Maruti Swift", "Ready", "5:00 PM", 1, false]],
  },
] as const;

/** A small, working look at three modules of a business system. */
export function SystemsDeck() {
  const still = useReducedMotion();
  const [active, setActive] = useState(0);
  const current = modules[active];

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (active + step + modules.length) % modules.length;
    setActive(next);
    (event.currentTarget.children[next] as HTMLElement).focus();
  };

  return (
    <div className="deck" data-cord={current.cord}>
      <div className="deck-tabs" role="tablist" aria-label="Workspace modules" onKeyDown={onKey}>
        {modules.map((item, i) => {
          const Icon = item.icon;
          return (
            <button key={item.id} type="button" role="tab" id={"deck-tab-" + item.id} aria-selected={i === active} aria-controls="deck-panel" tabIndex={i === active ? 0 : -1} data-cord={item.cord} onClick={() => setActive(i)}>
              {i === active && <motion.span className="deck-tab-mark" layoutId="deck-tab-mark" transition={still ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 34 }} />}
              <Icon size={19} aria-hidden="true" /><span>{item.label}</span>
            </button>
          );
        })}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={current.id} id="deck-panel" role="tabpanel" aria-labelledby={"deck-tab-" + current.id} className="deck-panel"
          initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={still ? undefined : { opacity: 0 }} transition={{ duration: 0.16 }}>
          <div className="deck-head">
            <h3>{current.title}</h3>
            <p><b>{current.metric}</b> {current.metricLabel}</p>
          </div>
          <table>
            <thead><tr>{current.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
            <tbody>
              {current.rows.map(([name, a, b, level, due], i) => (
                <tr key={name} data-due={due || undefined}>
                  <th scope="row">{name}</th><td>{a}</td><td>{b}</td>
                  <td className="deck-level" aria-hidden="true"><motion.i initial={still ? false : { scaleX: 0 }} animate={{ scaleX: level }} transition={{ duration: 0.7, delay: 0.08 + i * 0.07, ease: [0.16, 1, 0.3, 1] }} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
