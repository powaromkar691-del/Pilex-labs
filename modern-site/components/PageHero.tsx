import type { ReactNode } from "react";
import { CordHero } from "@/components/CordHero";
import type { Shape } from "@/lib/cords";

export function PageHero({ title, children, shape, layout = "beside" }: { title: ReactNode; children?: ReactNode; shape: Shape; layout?: "beside" | "band" }) {
  return (
    <section className={"page-hero page-hero-" + layout}>
      <CordHero shape={shape} />
      <div className="wrap page-hero-inner"><h1>{title}</h1><div className="page-hero-copy">{children}</div></div>
    </section>
  );
}
