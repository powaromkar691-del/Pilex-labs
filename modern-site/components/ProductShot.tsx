import { Bell, Boxes, CarFront, Globe, Users, Workflow } from "lucide-react";
import { art, MiniSite } from "@/components/MiniSite";
import type { Product } from "@/lib/products";
import { templates } from "@/lib/templates";

const stock = [["Brake pad set", "6", 0.5, true], ["Air filter", "4", 0.36, true], ["Engine oil 5W-30", "24", 1, false], ["Ceramic coating kit", "18", 0.8, false]] as const;
const jobs = [["Hyundai Creta", "Awaiting parts"], ["Honda City", "In progress"], ["Tata Nexon", "Received"], ["Maruti Swift", "Ready"]] as const;

/** A small picture of the product itself. Decorative: the name and text beside it carry the meaning. */
export function ProductShot({ item }: { item: Product }) {
  if (item.design) return <MiniSite item={templates.find((t) => t.id === item.design)!} />;
  return <div className="shot"><Picture slug={item.slug} /></div>;
}

function Picture({ slug }: { slug: string }) {
  if (slug === "shopify-store") {
    return (
      <div className="shot-in shot-shop">
        <div className="shot-shop-nav"><b>Form &amp; Field</b><span>Shop</span><span>Collections</span><span>Cart 2</span></div>
        <div className="shot-shop-art">{art.formfield}</div>
        <div className="shot-shop-copy"><b>Everyday jug</b><p>Glazed stoneware, made in small batches.</p><div><i /><i /><i /></div><span>Add to cart</span></div>
      </div>
    );
  }
  if (slug === "one-module-tool") {
    return (
      <div className="shot-in shot-tool">
        <div className="shot-bar"><b>Job cards</b><span>New job</span></div>
        <ul>{jobs.map(([name, status]) => <li key={name}><CarFront /><b>{name}</b><span>{status}</span></li>)}</ul>
      </div>
    );
  }
  if (slug === "automation") {
    return (
      <div className="shot-in shot-flow">
        <svg viewBox="0 0 400 300" aria-hidden="true"><path d="M92 62C260 62 330 90 300 146S110 170 104 232" /></svg>
        <span><Globe />Enquiry arrives</span><span><Users />Lead is saved</span><span><Bell />Team is told</span>
      </div>
    );
  }
  return (
    <div className="shot-in shot-suite">
      <div className="shot-rail"><Boxes /><Users /><CarFront /><Workflow /></div>
      <div className="shot-main">
        <div className="shot-bar"><b>Stock</b><span>Add product</span></div>
        <ul>{stock.map(([name, count, level, low]) => <li key={name} data-low={low || undefined}><b>{name}</b><i><em style={{ width: level * 100 + "%" }} /></i><span>{count}</span></li>)}</ul>
        <p>2 products are below their reorder level</p>
      </div>
    </div>
  );
}
