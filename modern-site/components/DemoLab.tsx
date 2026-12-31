"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity, AlertTriangle, ArrowRight, ArrowUpRight, Boxes, Building2, CalendarClock,
  CarFront, CheckCircle2, ChevronDown, CirclePlus, Clock3, Download, FileText,
  LayoutDashboard, Mail, Minus, Package, Play, Plus, RotateCcw, Search, TrendingUp,
  Users, Workflow, X, Zap
} from "lucide-react";

type Module = "overview" | "inventory" | "crm" | "service" | "automation";
type LeadStage = "New" | "Qualified" | "Proposal" | "Won";
type JobStatus = "Received" | "Awaiting parts" | "In progress" | "Ready for collection" | "Completed";
type Product = { id: string; name: string; category: string; stock: number; reorder: number; price: number; supplier: string };
type Lead = { id: string; name: string; company: string; email: string; source: string; stage: LeadStage; value: number; nextAction: string };
type Job = { id: string; vehicle: string; customer: string; service: string; technician: string; status: JobStatus; due: string; estimate: number };
type Rule = { id: string; name: string; trigger: string; action: string; enabled: boolean };
type PurchaseOrder = { id: string; supplier: string; item: string; quantity: number; amount: number; status: string; time: string };
type ActivityItem = { id: string; module: string; message: string; time: string };
type StoredDemo = { stock: Product[]; leads: Lead[]; jobs: Job[]; rules: Rule[]; orders: PurchaseOrder[]; activity: ActivityItem[] };

const STORAGE_KEY = "knotframe-operations-demo-v3";
const initialStock: Product[] = [
  { id: "PR-104", name: "Ceramic coating kit", category: "Workshop", stock: 18, reorder: 8, price: 2450, supplier: "AutoCare Supply" },
  { id: "PR-118", name: "Brake pad set", category: "Parts", stock: 6, reorder: 10, price: 1850, supplier: "Northline Parts" },
  { id: "PR-126", name: "Engine oil 5W-30", category: "Fluids", stock: 24, reorder: 12, price: 890, supplier: "Torque Trade" },
  { id: "PR-139", name: "Air filter", category: "Parts", stock: 4, reorder: 8, price: 620, supplier: "Northline Parts" },
  { id: "PR-144", name: "Microfibre cloth pack", category: "Workshop", stock: 31, reorder: 12, price: 320, supplier: "AutoCare Supply" }
];
const initialLeads: Lead[] = [
  { id: "LD-204", name: "Aarav Mehta", company: "Mehta Retail", email: "aarav@example.test", source: "Website", stage: "New", value: 42000, nextAction: "Call today" },
  { id: "LD-207", name: "Sana Kulkarni", company: "Studio Serein", email: "sana@example.test", source: "Instagram", stage: "Qualified", value: 28500, nextAction: "Share proposal" },
  { id: "LD-211", name: "Rohan Patil", company: "Patil Distributors", email: "rohan@example.test", source: "Referral", stage: "Proposal", value: 76000, nextAction: "Follow up tomorrow" }
];
const initialJobs: Job[] = [
  { id: "JOB-081", vehicle: "Honda City, MH 12 AB 4102", customer: "Nikhil Shah", service: "Periodic service", technician: "Kunal", status: "In progress", due: "11:30 AM", estimate: 6800 },
  { id: "JOB-084", vehicle: "Hyundai Creta, MH 09 CD 2048", customer: "Priya Joshi", service: "Brake inspection", technician: "Ritesh", status: "Awaiting parts", due: "1:00 PM", estimate: 4200 },
  { id: "JOB-089", vehicle: "Tata Nexon, MH 10 EF 7712", customer: "Amit Desai", service: "AC diagnostics", technician: "Kunal", status: "Received", due: "3:15 PM", estimate: 2500 }
];
const initialRules: Rule[] = [
  { id: "WF-01", name: "New enquiry assignment", trigger: "When a website enquiry arrives", action: "Create a lead and assign an owner", enabled: true },
  { id: "WF-02", name: "Low-stock follow-up", trigger: "When stock falls below reorder level", action: "Create a replenishment task", enabled: true },
  { id: "WF-03", name: "Appointment reminder", trigger: "24 hours before an appointment", action: "Prepare a customer reminder", enabled: false },
  { id: "WF-04", name: "Service completion follow-up", trigger: "When a service job is completed", action: "Create the next-service task", enabled: true }
];
const initialActivity: ActivityItem[] = [
  { id: "A-01", module: "Inventory", message: "Low-stock watch is monitoring 2 sample products.", time: "09:42 AM" },
  { id: "A-02", module: "CRM", message: "Sana Kulkarni moved into the qualified stage.", time: "09:28 AM" },
  { id: "A-03", module: "Service desk", message: "JOB-081 assigned to Kunal.", time: "09:10 AM" }
];
const definitions = [
  { id: "overview" as const, label: "Overview", meta: "Business pulse", icon: LayoutDashboard },
  { id: "inventory" as const, label: "Inventory", meta: "Stock control", icon: Boxes },
  { id: "crm" as const, label: "CRM", meta: "Customer pipeline", icon: Users },
  { id: "service" as const, label: "Service desk", meta: "Job management", icon: CarFront },
  { id: "automation" as const, label: "Automation", meta: "Workflow rules", icon: Workflow }
];
const stages: LeadStage[] = ["New", "Qualified", "Proposal", "Won"];
const jobStatuses: JobStatus[] = ["Received", "Awaiting parts", "In progress", "Ready for collection", "Completed"];
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
let lastId = 0;
/** Unique even when several records are made in the same millisecond. */
const makeId = (prefix: string) => {
  lastId = Math.max(Date.now(), lastId + 1);
  return prefix + "-" + lastId.toString().slice(-6);
};
/** Keeps a saved list only if every record still has the fields the demo draws. */
const readList = <T extends object>(value: unknown, sample: T, allowed: Partial<Record<keyof T, readonly unknown[]>> = {}): T[] | null => {
  if (!Array.isArray(value)) return null;
  const keys = Object.keys(sample) as (keyof T)[];
  const good = value.every(row => row && typeof row === "object" && keys.every(key =>
    typeof row[key] === typeof sample[key] && (typeof row[key] !== "number" || Number.isFinite(row[key])) && (!allowed[key] || allowed[key].includes(row[key]))
  ));
  return good ? value as T[] : null;
};
/** Shows the browser's own message on the first field that needs attention. */
const checkForm = (form: HTMLFormElement, takenSkus: string[] = []) => {
  for (const field of form.querySelectorAll<HTMLInputElement>("input[required]")) {
    const value = field.value.trim();
    const problem = !value ? "Fill in this field." : field.name === "sku" && takenSkus.includes(value.toUpperCase()) ? "This SKU is already in the list. Use a different one." : "";
    field.setCustomValidity(problem);
    if (!problem) continue;
    field.addEventListener("input", () => field.setCustomValidity(""), { once: true });
    field.reportValidity();
    return false;
  }
  return true;
};
const sampleOrder: PurchaseOrder = { id: "", supplier: "", item: "", quantity: 0, amount: 0, status: "", time: "" };
const timeNow = () => new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });

export function DemoLab() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState<Module>("overview");
  const [stock, setStock] = useState(initialStock);
  const [leads, setLeads] = useState(initialLeads);
  const [jobs, setJobs] = useState(initialJobs);
  const [rules, setRules] = useState(initialRules);
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [activity, setActivity] = useState(initialActivity);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [stockFilter, setStockFilter] = useState("All items");
  const [leadFilter, setLeadFilter] = useState("All stages");
  const [composer, setComposer] = useState<Module | null>(null);
  const [notice, setNotice] = useState("Workspace ready. Changes are saved in this browser.");
  const [ruleTest, setRuleTest] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<StoredDemo>;
        setStock(readList(saved?.stock, initialStock[0]) ?? initialStock);
        setLeads(readList(saved?.leads, initialLeads[0], { stage: stages }) ?? initialLeads);
        setJobs(readList(saved?.jobs, initialJobs[0], { status: jobStatuses }) ?? initialJobs);
        setRules(readList(saved?.rules, initialRules[0]) ?? initialRules);
        setOrders(readList(saved?.orders, sampleOrder) ?? []);
        setActivity(readList(saved?.activity, initialActivity[0]) ?? initialActivity);
      }
    } catch {
      setNotice("A saved demo state could not be read. The sample workspace has been loaded.");
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      const saved: StoredDemo = { stock, leads, jobs, rules, orders, activity };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      setNotice("Browser storage is unavailable. Changes remain active until this page is closed.");
    }
  }, [ready, stock, leads, jobs, rules, orders, activity]);

  const log = (module: string, message: string) => {
    setActivity(rows => [{ id: makeId("ACT"), module, message, time: timeNow() }, ...rows].slice(0, 12));
    setNotice(message + " Saved in this browser.");
  };
  const reset = () => {
    setStock(initialStock);
    setLeads(initialLeads);
    setJobs(initialJobs);
    setRules(initialRules);
    setOrders([]);
    setActivity(initialActivity);
    setQuery("");
    setStockFilter("All items");
    setLeadFilter("All stages");
    setComposer(null);
    setRuleTest(null);
    setNotice("Sample workspace restored to its original data.");
  };

  const filteredStock = useMemo(() => stock.filter(p =>
    (stockFilter === "All items" || (stockFilter === "Low stock" && p.stock <= p.reorder) || (stockFilter === "Healthy stock" && p.stock > p.reorder)) &&
    (p.name + " " + p.id + " " + p.supplier + " " + p.category).toLowerCase().includes(query.toLowerCase())
  ), [stock, stockFilter, query]);
  const filteredLeads = useMemo(() => leads.filter(l =>
    (leadFilter === "All stages" || l.stage === leadFilter) &&
    (l.name + " " + l.company + " " + l.email + " " + l.source).toLowerCase().includes(query.toLowerCase())
  ), [leads, leadFilter, query]);
  const lowStock = stock.filter(p => p.stock <= p.reorder);
  const pipelineValue = leads.filter(l => l.stage !== "Won").reduce((sum, l) => sum + l.value, 0);
  const openJobs = jobs.filter(j => j.status !== "Completed").length;
  const current = definitions.find(item => item.id === active) ?? definitions[0];

  const adjustStock = (id: string, delta: number) => {
    const product = stock.find(p => p.id === id);
    if (!product || product.stock + delta < 0) return;
    setStock(rows => rows.map(p => p.id === id ? { ...p, stock: p.stock + delta } : p));
    log("Inventory", product.name + " stock " + (delta > 0 ? "increased" : "decreased") + " by " + Math.abs(delta) + ".");
  };
  const createPurchaseOrder = (product: Product) => {
    const quantity = Math.max(product.reorder - product.stock, 1);
    const order: PurchaseOrder = {
      id: makeId("PO"), supplier: product.supplier, item: product.name, quantity,
      amount: quantity * product.price, status: "Draft", time: timeNow()
    };
    setOrders(rows => [order, ...rows]);
    log("Inventory", "Draft purchase order created for " + product.name + ".");
  };
  const changeLeadStage = (id: string, stage: LeadStage) => {
    const lead = leads.find(item => item.id === id);
    setLeads(rows => rows.map(item => item.id === id ? { ...item, stage } : item));
    if (lead) log("CRM", lead.name + " moved to " + stage + ".");
  };
  const changeJobStatus = (id: string, status: JobStatus) => {
    const job = jobs.find(item => item.id === id);
    setJobs(rows => rows.map(item => item.id === id ? { ...item, status } : item));
    if (job) log("Service desk", job.id + " updated to " + status + ".");
  };
  const addProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checkForm(event.currentTarget, stock.map(p => p.id))) return;
    const data = new FormData(event.currentTarget);
    const product: Product = {
      id: String(data.get("sku")).trim().toUpperCase() || makeId("PR"),
      name: String(data.get("name")).trim(),
      category: String(data.get("category")).trim(),
      stock: Number(data.get("stock")),
      reorder: Number(data.get("reorder")),
      price: Number(data.get("price")),
      supplier: String(data.get("supplier")).trim()
    };
    setStock(rows => [product, ...rows]);
    setComposer(null);
    log("Inventory", "Product " + product.name + " was added to the catalogue.");
  };
  const addLead = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checkForm(event.currentTarget)) return;
    const data = new FormData(event.currentTarget);
    const lead: Lead = {
      id: makeId("LD"), name: String(data.get("name")).trim(), company: String(data.get("company")).trim(),
      email: String(data.get("email")).trim(), source: String(data.get("source")),
      stage: String(data.get("stage")) as LeadStage, value: Number(data.get("value")),
      nextAction: String(data.get("nextAction")).trim() || "Plan follow-up"
    };
    setLeads(rows => [lead, ...rows]);
    setComposer(null);
    log("CRM", "New lead " + lead.name + " was added to the pipeline.");
  };
  const addJob = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checkForm(event.currentTarget)) return;
    const data = new FormData(event.currentTarget);
    const job: Job = {
      id: makeId("JOB"), customer: String(data.get("customer")).trim(), vehicle: String(data.get("vehicle")).trim(),
      service: String(data.get("service")).trim(), technician: String(data.get("technician")).trim(),
      status: String(data.get("status")) as JobStatus, due: String(data.get("due")).trim(),
      estimate: Number(data.get("estimate"))
    };
    setJobs(rows => [job, ...rows]);
    setComposer(null);
    log("Service desk", "Job card " + job.id + " was created.");
  };
  const addRule = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!checkForm(event.currentTarget)) return;
    const data = new FormData(event.currentTarget);
    const rule: Rule = {
      id: makeId("WF"), name: String(data.get("name")).trim(), trigger: String(data.get("trigger")).trim(),
      action: String(data.get("action")).trim(), enabled: true
    };
    setRules(rows => [rule, ...rows]);
    setComposer(null);
    log("Automation", "Rule " + rule.name + " was created and enabled.");
  };
  const toggleRule = (rule: Rule) => {
    const enabled = !rule.enabled;
    setRules(rows => rows.map(item => item.id === rule.id ? { ...item, enabled } : item));
    log("Automation", rule.name + " " + (enabled ? "enabled" : "paused") + ".");
  };
  const testRule = (rule: Rule) => {
    setRuleTest(rule.id);
    log("Automation", "Test completed for " + rule.name + ". No external action was sent.");
  };
  const exportCsv = (kind: "inventory" | "crm" | "service") => {
    // A leading apostrophe stops spreadsheet apps running a typed value as a formula.
    const quote = (value: string | number) => '"' + (typeof value === "string" ? value.replace(/^(?=[=+\-@\t\r])/, "'") : String(value)).replaceAll('"', '""') + '"';
    const rows: (string | number)[][] = kind === "inventory"
      ? [["SKU", "Product", "Category", "Stock", "Reorder at", "Unit price", "Supplier"], ...stock.map(p => [p.id, p.name, p.category, p.stock, p.reorder, p.price, p.supplier])]
      : kind === "crm"
        ? [["ID", "Name", "Company", "Email", "Source", "Stage", "Value", "Next action"], ...leads.map(l => [l.id, l.name, l.company, l.email, l.source, l.stage, l.value, l.nextAction])]
        : [["Job ID", "Customer", "Vehicle", "Service", "Technician", "Status", "Due", "Estimate"], ...jobs.map(j => [j.id, j.customer, j.vehicle, j.service, j.technician, j.status, j.due, j.estimate])];
    const csv = rows.map(row => row.map(quote).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "knotframe-" + kind + "-demo.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    log(kind === "crm" ? "CRM" : kind === "service" ? "Service desk" : "Inventory", "CSV export prepared.");
  };

  const openComposer = (module: Module) => {
    setActive(module);
    setQuery("");
    setComposer(module);
  };

  return (
    <div className="demo-shell">
      <aside className="demo-sidebar">
        <div className="demo-brand">
          <span className="demo-brand-mark">K</span>
          <div><b>Knotframe</b><small>Operations suite</small></div>
        </div>
        <div className="demo-workspace-label">Sample workspace</div>
        <nav aria-label="Demo modules">
          {definitions.map(item => {
            const Icon = item.icon;
            return <button type="button" key={item.id} onClick={() => { setActive(item.id); setQuery(""); setComposer(null); }} className={active === item.id ? "active" : ""} aria-current={active === item.id ? "page" : undefined}>
              <Icon size={16}/><span>{item.label}<small>{item.meta}</small></span><ArrowUpRight size={13}/>
            </button>;
          })}
        </nav>
        <div className="demo-sidebar-bottom"><span className="demo-status-dot"/>{ready ? "Saved in this browser" : "Loading workspace"}<small>Fictional sample records</small></div>
      </aside>

      <div className="demo-main">
        <header className="demo-topbar">
          <div>{current.label}</div>
          <div className="demo-top-actions"><span className="demo-save-state"><i/> {ready ? "Saved locally" : "Loading"}</span><button type="button" onClick={reset}><RotateCcw size={13}/> Reset sample data</button><span className="demo-avatar">KF</span></div>
        </header>

        <div className="demo-content">
          <div className="demo-greeting">
            <div>
              <h3>{active === "overview" ? "Good work starts with a clear view." : active === "inventory" ? "Inventory overview" : active === "crm" ? "Customer pipeline" : active === "service" ? "Workshop service desk" : "Workflow automation"}</h3>
              <p>{active === "overview" ? "A single place to see what is moving, what is waiting and what needs attention." : active === "inventory" ? "Manage catalogue records, monitor reorder levels and prepare supplier orders." : active === "crm" ? "Capture enquiries, track deal stages and keep the next action visible." : active === "service" ? "Create job cards, assign technicians and move work through the service queue." : "Build simple rules, test the logic and control which workflows are enabled."}</p>
            </div>
          </div>

          {active === "overview" ? (
            <>
              <div className="demo-metric-row">
                <Metric label="Products" value={String(stock.length)} note={lowStock.length + " below reorder level"}/>
                <Metric label="Open leads" value={String(leads.filter(l => l.stage !== "Won").length)} note={money(pipelineValue) + " in pipeline"}/>
                <Metric label="Open jobs" value={String(openJobs)} note={jobs.length + " job cards in total"}/>
                <Metric label="Running rules" value={String(rules.filter(r => r.enabled).length)} note={rules.length + " configured"}/>
              </div>
              <div className="demo-desk-layout">
                <section className="demo-overview-card demo-desk-main">
                  <div className="demo-panel-head">
                    <div><h4>Worth a look today</h4></div>
                    <span className="demo-desk-count">{lowStock.length + jobs.filter(j => j.status === "Awaiting parts").length} items</span>
                  </div>
                  {lowStock.length === 0 && !jobs.some(j => j.status === "Awaiting parts") ? <p className="demo-all-clear"><CheckCircle2 size={15}/> Everything in this sample workspace is moving.</p> :
                    <div className="demo-desk-list">
                      {lowStock.map(product => <article key={product.id}>
                        <span className="demo-desk-mark stock"><Boxes size={14}/></span>
                        <div><b>{product.name}</b><small>Only {product.stock} left, reorder point is {product.reorder}</small></div>
                        <button type="button" onClick={() => createPurchaseOrder(product)}>Prepare order <ArrowUpRight size={12}/></button>
                      </article>)}
                      {jobs.filter(j => j.status === "Awaiting parts").map(job => <article key={job.id}>
                        <span className="demo-desk-mark job"><CarFront size={14}/></span>
                        <div><b>{job.id}, {job.customer}</b><small>{job.vehicle}, waiting for parts</small></div>
                        <button type="button" onClick={() => setActive("service")}>Open job <ArrowUpRight size={12}/></button>
                      </article>)}
                    </div>}
                  <div className="demo-desk-foot">Sample data only, review items before taking action</div>
                </section>
                <aside className="demo-desk-aside">
                  <section className="demo-overview-card">
                    <div className="demo-panel-head"><div><h4>What’s been happening</h4></div></div>
                    <ActivityFeed items={activity.slice(0, 4)}/>
                  </section>
                  <section className="demo-overview-card demo-shortcuts">
                    <div className="demo-panel-head"><div><h4>Open a workspace</h4></div></div>
                    <button type="button" onClick={() => setActive("inventory")}><Boxes size={15}/> Inventory <ArrowRight size={13}/></button>
                    <button type="button" onClick={() => setActive("crm")}><Users size={15}/> Customer pipeline <ArrowRight size={13}/></button>
                    <button type="button" onClick={() => setActive("service")}><CarFront size={15}/> Service jobs <ArrowRight size={13}/></button>
                    <button type="button" onClick={() => setActive("automation")}><Workflow size={15}/> Workflow rules <ArrowRight size={13}/></button>
                  </section>
                </aside>
              </div>
            </>
          ) : null}

          {active === "inventory" ? (
            <section className="demo-panel">
              <div className="demo-panel-head demo-module-head">
                <div><span>{stock.length} records</span><h4>Product inventory</h4></div>
                <div className="demo-toolbar">
                  <div className="demo-search"><Search size={14}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products" aria-label="Search products"/></div>
                  <select value={stockFilter} onChange={e => setStockFilter(e.target.value)} aria-label="Filter inventory"><option>All items</option><option>Low stock</option><option>Healthy stock</option></select>
                  <button className="demo-quiet-button" type="button" onClick={() => exportCsv("inventory")}><Download size={13}/> Export</button>
                  <button className="demo-primary-button" type="button" onClick={() => setComposer(composer === "inventory" ? null : "inventory")}><Plus size={14}/> Add product</button>
                </div>
              </div>
              {composer === "inventory" ? <form className="demo-create-form" onSubmit={addProduct}>
                <div className="demo-form-title"><b>New catalogue record</b><button type="button" onClick={() => setComposer(null)} aria-label="Close form"><X size={15}/></button></div>
                <label>Product name<input name="name" placeholder="e.g. Cabin air filter" required/></label>
                <label>SKU<input name="sku" placeholder="e.g. PR-150" required/></label>
                <label>Category<input name="category" placeholder="Parts, fluids..." required/></label>
                <label>Supplier<input name="supplier" placeholder="Supplier name" required/></label>
                <label>Opening stock<input name="stock" type="number" min="0" defaultValue="10" required/></label>
                <label>Reorder at<input name="reorder" type="number" min="0" defaultValue="5" required/></label>
                <label>Unit price (₹)<input name="price" type="number" min="0" step="1" defaultValue="500" required/></label>
                <button className="demo-primary-button" type="submit"><CheckCircle2 size={14}/> Save product</button>
              </form> : null}
              <div className="demo-table-wrap">
                <table className="demo-table"><thead><tr><th>Product</th><th>SKU and supplier</th><th>In stock</th><th>Unit price</th><th>Adjust</th><th>Order</th></tr></thead>
                  <tbody>{filteredStock.map(p => <tr key={p.id}>
                    <td><b>{p.name}</b><small>{p.category}</small></td><td>{p.id}<small>{p.supplier}</small></td>
                    <td><span className={p.stock <= p.reorder ? "demo-low" : "demo-stock"}>{p.stock} units</span><small>Reorder at {p.reorder}</small></td>
                    <td>{money(p.price)}</td>
                    <td><div className="demo-stepper"><button type="button" onClick={() => adjustStock(p.id, -1)} aria-label={"Decrease " + p.name + " stock"} disabled={p.stock === 0}><Minus size={12}/></button><button type="button" onClick={() => adjustStock(p.id, 1)} aria-label={"Increase " + p.name + " stock"}><Plus size={12}/></button></div></td>
                    <td><button className="demo-table-action" type="button" onClick={() => createPurchaseOrder(p)}><CirclePlus size={12}/> Draft PO</button></td>
                  </tr>)}</tbody>
                </table>
                {filteredStock.length === 0 ? <p className="demo-empty">No sample products match this search.</p> : null}
              </div>
              <div className="demo-order-strip">
                <div><span>Draft purchase orders</span><b>{orders.length}</b></div>
                {orders.length ? <div className="demo-order-list">{orders.slice(0, 3).map(order => <span key={order.id}><b>{order.id}</b>{order.item}, {order.quantity} units, {money(order.amount)} <i>{order.status}</i></span>)}</div> : <p>No purchase orders drafted yet. Use “Draft PO” on any product to prepare one.</p>}
              </div>
              <div className="demo-panel-foot"><span><Package size={13}/> Stock changes and draft orders are saved locally</span><span>No supplier orders are sent</span></div>
            </section>
          ) : null}

          {active === "crm" ? (
            <section className="demo-panel">
              <div className="demo-panel-head demo-module-head">
                <div><span>{leads.length} records</span><h4>Enquiry follow-through</h4></div>
                <div className="demo-toolbar">
                  <div className="demo-search"><Search size={14}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search contacts" aria-label="Search contacts"/></div>
                  <select value={leadFilter} onChange={e => setLeadFilter(e.target.value)} aria-label="Filter leads"><option>All stages</option>{stages.map(stage => <option key={stage}>{stage}</option>)}</select>
                  <button className="demo-quiet-button" type="button" onClick={() => exportCsv("crm")}><Download size={13}/> Export</button>
                  <button className="demo-primary-button" type="button" onClick={() => setComposer(composer === "crm" ? null : "crm")}><Plus size={14}/> Add lead</button>
                </div>
              </div>
              <div className="demo-pipeline">{stages.map(stage => <div key={stage}><span>{stage}</span><b>{leads.filter(l => l.stage === stage).length}</b><i style={{ width: Math.max(8, Math.min(100, leads.filter(l => l.stage === stage).length / Math.max(1, leads.length) * 100)) + "%" }}/></div>)}</div>
              {composer === "crm" ? <form className="demo-create-form" onSubmit={addLead}>
                <div className="demo-form-title"><b>New customer enquiry</b><button type="button" onClick={() => setComposer(null)} aria-label="Close form"><X size={15}/></button></div>
                <label>Contact name<input name="name" placeholder="Full name" required/></label>
                <label>Company<input name="company" placeholder="Business name" required/></label>
                <label>Email<input name="email" type="email" placeholder="name@example.com" required/></label>
                <label>Lead source<select name="source" defaultValue="Website"><option>Website</option><option>Referral</option><option>Instagram</option><option>Walk-in</option><option>Other</option></select></label>
                <label>Stage<select name="stage" defaultValue="New">{stages.map(stage => <option key={stage}>{stage}</option>)}</select></label>
                <label>Estimated value (₹)<input name="value" type="number" min="0" defaultValue="15000" required/></label>
                <label>Next action<input name="nextAction" placeholder="e.g. Call tomorrow"/></label>
                <button className="demo-primary-button" type="submit"><CheckCircle2 size={14}/> Save lead</button>
              </form> : null}
              <div className="demo-lead-list">{filteredLeads.map(lead => <article key={lead.id}>
                <span className="demo-lead-avatar">{lead.name.split(" ").map(part => part[0]).join("")}</span>
                <div className="demo-lead-main"><b>{lead.name}</b><small>{lead.company}, {lead.email}</small></div>
                <div className="demo-lead-value"><b>{money(lead.value)}</b><small>{lead.source}, {lead.nextAction}</small></div>
                <label className="demo-stage-select"><span className={"demo-stage stage-" + lead.stage.toLowerCase()}>{lead.stage}</span><select aria-label={"Change stage for " + lead.name} value={lead.stage} onChange={e => changeLeadStage(lead.id, e.target.value as LeadStage)}>{stages.map(stage => <option key={stage}>{stage}</option>)}</select></label>
              </article>)}</div>
              {filteredLeads.length === 0 ? <p className="demo-empty">No leads match this search or stage.</p> : null}
              <div className="demo-panel-foot"><span><Users size={13}/> Customer details and stage changes persist locally</span><span>No emails or messages are sent</span></div>
            </section>
          ) : null}

          {active === "service" ? (
            <section className="demo-panel">
              <div className="demo-panel-head demo-module-head">
                <div><span>{jobs.length} job cards</span><h4>Today's service queue</h4></div>
                <div className="demo-toolbar">
                  <div className="demo-search"><Search size={14}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search jobs" aria-label="Search jobs"/></div>
                  <button className="demo-quiet-button" type="button" onClick={() => exportCsv("service")}><Download size={13}/> Export</button>
                  <button className="demo-primary-button" type="button" onClick={() => setComposer(composer === "service" ? null : "service")}><Plus size={14}/> New job card</button>
                </div>
              </div>
              {composer === "service" ? <form className="demo-create-form" onSubmit={addJob}>
                <div className="demo-form-title"><b>Create service job card</b><button type="button" onClick={() => setComposer(null)} aria-label="Close form"><X size={15}/></button></div>
                <label>Customer<input name="customer" placeholder="Customer name" required/></label>
                <label>Vehicle / identifier<input name="vehicle" placeholder="Vehicle and registration" required/></label>
                <label>Service required<input name="service" placeholder="e.g. Full service" required/></label>
                <label>Technician<input name="technician" placeholder="Assigned person" required/></label>
                <label>Due time<input name="due" placeholder="e.g. 4:30 PM" required/></label>
                <label>Estimate (₹)<input name="estimate" type="number" min="0" defaultValue="2500" required/></label>
                <label>Initial status<select name="status" defaultValue="Received">{jobStatuses.map(status => <option key={status}>{status}</option>)}</select></label>
                <button className="demo-primary-button" type="submit"><CheckCircle2 size={14}/> Create job card</button>
              </form> : null}
              <div className="demo-job-list">{jobs.filter(j => (j.id + " " + j.vehicle + " " + j.customer + " " + j.service + " " + j.technician).toLowerCase().includes(query.toLowerCase())).map(job => <article key={job.id}>
                <div className="demo-job-icon"><CarFront size={19}/></div>
                <div className="demo-job-main"><b>{job.vehicle}</b><small>{job.id}, {job.customer}, {job.technician}</small><span>{job.service}, Estimate {money(job.estimate)}</span></div>
                <div className="demo-job-due"><small>Due</small><b>{job.due}</b></div>
                <label className="demo-job-status-select"><span className="demo-job-status">{job.status}</span><select aria-label={"Update status for " + job.id} value={job.status} onChange={e => changeJobStatus(job.id, e.target.value as JobStatus)}>{jobStatuses.map(status => <option key={status}>{status}</option>)}</select></label>
              </article>)}</div>
              {jobs.filter(j => (j.id + " " + j.vehicle + " " + j.customer + " " + j.service + " " + j.technician).toLowerCase().includes(query.toLowerCase())).length === 0 ? <p className="demo-empty">No job cards match this search.</p> : null}
              <div className="demo-panel-foot"><span><CarFront size={13}/> Job cards and technician assignments are editable</span><span>No customer notifications are sent</span></div>
            </section>
          ) : null}

          {active === "automation" ? (
            <section className="demo-panel">
              <div className="demo-panel-head demo-module-head">
                <div><span>{rules.length} rules</span><h4>Automations & triggers</h4></div>
                <button className="demo-primary-button" type="button" onClick={() => setComposer(composer === "automation" ? null : "automation")}><Plus size={14}/> New rule</button>
              </div>
              {composer === "automation" ? <form className="demo-create-form" onSubmit={addRule}>
                <div className="demo-form-title"><b>Configure a workflow rule</b><button type="button" onClick={() => setComposer(null)} aria-label="Close form"><X size={15}/></button></div>
                <label>Rule name<input name="name" placeholder="e.g. Follow up after enquiry" required/></label>
                <label>Trigger<input name="trigger" placeholder="When something happens..." required/></label>
                <label>Action<input name="action" placeholder="Then do this..." required/></label>
                <button className="demo-primary-button" type="submit"><Zap size={14}/> Save and enable</button>
              </form> : null}
              <div className="demo-automation-list">{rules.map(rule => <article key={rule.id}>
                <span className="demo-rule-icon"><Workflow size={17}/></span>
                <div><b>{rule.name}</b><p><strong>When</strong> {rule.trigger}</p><p><strong>Then</strong> {rule.action}</p><small>{rule.id}, {rule.enabled ? "Enabled" : "Paused"}</small></div>
                <button className="demo-test-button" type="button" onClick={() => testRule(rule)}><Play size={12}/> Test</button>
                <button type="button" role="switch" aria-checked={rule.enabled} className={rule.enabled ? "demo-switch on" : "demo-switch"} onClick={() => toggleRule(rule)} aria-label={(rule.enabled ? "Pause " : "Enable ") + rule.name}><i/></button>
                {ruleTest === rule.id ? <span className="demo-test-result"><CheckCircle2 size={12}/> Test passed locally</span> : null}
              </article>)}</div>
              <div className="demo-automation-log"><span>Recent tests and activity</span><ActivityFeed items={activity.filter(item => item.module === "Automation").slice(0, 4)}/></div>
              <div className="demo-panel-foot"><span><Workflow size={13}/> Rule tests simulate the configured action</span><span>No email, WhatsApp or external service is called</span></div>
            </section>
          ) : null}

          {active !== "overview" && active !== "automation" ? (
            <div className="demo-notice" role="status"><span className="demo-status-dot"/>{notice}</div>
          ) : null}
          {active === "overview" ? <div className="demo-notice" role="status"><span className="demo-status-dot"/>{notice}</div> : null}
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <article className="demo-metric"><span>{label}</span><b>{value}</b><small>{note}</small></article>;
}

function ActivityFeed({ items }: { items: ActivityItem[] }) {
  if (!items.length) return <p className="demo-empty">No activity recorded in this module yet.</p>;
  return <div className="demo-activity-feed">{items.map(item => <div key={item.id}><span className="demo-activity-icon"><Activity size={13}/></span><span><b>{item.message}</b><small>{item.module}, {item.time}</small></span></div>)}</div>;
}
