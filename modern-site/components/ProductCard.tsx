import Link from "next/link";
import { ProductShot } from "@/components/ProductShot";
import type { Product } from "@/lib/products";

export function ProductCard({ item, wide = false, as: Heading = "h3" }: { item: Product; wide?: boolean; as?: "h2" | "h3" }) {
  return (
    <Link href={"/products/" + item.slug} className={"product" + (wide ? " product-wide" : "")} data-cord={item.cord}>
      <span className="product-shot" aria-hidden="true"><ProductShot item={item} /></span>
      <span className="product-copy">
        <Heading>{item.name}</Heading>
        <span className="product-line">{item.line}</span>
        <span className="product-price"><small>From</small> {item.price}</span>
      </span>
    </Link>
  );
}
