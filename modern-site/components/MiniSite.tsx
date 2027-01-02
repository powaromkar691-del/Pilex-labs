import { Photo } from "@/components/Photo";
import type { Template } from "@/lib/templates";

/** A miniature of the design's home page: a picture of the real page where there is one, or a small drawn version. Everything inside scales with its width. */
export function MiniSite({ item, sizes = "(min-width: 900px) 50vw, 94vw" }: { item: Template; sizes?: string }) {
  if (item.page) {
    return (
      <div className="mini mini-real">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="mini-page"><img src={`/designs/${item.id}-960.webp`} srcSet={`/designs/${item.id}-960.webp 960w, /designs/${item.id}-1600.webp 1600w`} sizes={sizes} width={960} height={1440} alt="" loading="lazy" decoding="async" /></div>
      </div>
    );
  }
  const [hero, ...more] = item.photos!;
  return (
    <div className={"mini mini-" + item.id}>
      <div className="mini-page">
        <div className="mini-nav"><b>{item.name}</b><span>{item.pages.slice(1, 4).map((page) => <i key={page}>{page}</i>)}</span></div>
        <div className="mini-hero"><div className="mini-copy"><p className="mini-title">{item.headline}</p><p className="mini-sub">{item.sub}</p><span className="mini-cta">{item.cta}</span></div><div className="mini-art"><Photo name={hero} sizes={sizes} alt="" /></div></div>
        <div className="mini-strip">{more.map((name) => <div key={name}><Photo name={name} sizes="(min-width: 900px) 20vw, 34vw" alt="" /></div>)}</div>
        <div className="mini-more">{item.features.map((feature) => <span key={feature}>{feature}</span>)}</div>
        <div className="mini-foot"><b>{item.name}</b><i>{item.pages[item.pages.length - 1]}</i></div>
      </div>
    </div>
  );
}
