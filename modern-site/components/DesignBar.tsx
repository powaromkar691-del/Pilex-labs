import Link from "next/link";
import { orderLink } from "@/lib/products";

/** Sits above every full-page design, so nobody takes the example for a real business. */
export function DesignBar({ name }: { name: string }) {
  return (
    <aside className="design-bar" aria-label="About this page">
      <style>{`body{margin:0}.design-bar{position:relative;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:6px 20px;min-height:48px;padding:4px clamp(14px,3vw,40px);background:#000;color:#f4f1fb;font:500 15px/1.3 "Segoe UI",system-ui,sans-serif}.design-bar p{margin:0}.design-bar div{display:flex;gap:6px 18px}.design-bar a{display:inline-flex;align-items:center;min-height:44px;color:#f4f1fb;text-underline-offset:4px;white-space:nowrap}.design-bar a:focus-visible{outline:3px solid #ffb01f;outline-offset:2px}@media(max-width:560px){.design-bar{font-size:14px}.design-bar .design-bar-more{display:none}}`}</style>
      <p>{name} is an example design<span className="design-bar-more"> by Knotframe, not a real business</span>.</p>
      <div><Link className="design-bar-more" href="/templates/">All designs</Link><Link href={orderLink(`Website, ${name} design`)}>Order this design</Link></div>
    </aside>
  );
}
