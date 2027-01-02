"use client";

import { Clip, Pic } from "./Clip";
import { usePullback } from "./pullback";

const facts = (
  <dl className="facts">
    <div><dt>Price</dt><dd>₹350 a photo, from 10 photos</dd></div>
    <div><dt>Ready in</dt><dd>5 working days</dd></div>
    <div><dt>You get</dt><dd>A large file for print and a square one for WhatsApp and your shop page</dd></div>
    <div><dt>Gold and silver</dt><dd>Photographed while you sit with it, never kept overnight</dd></div>
  </dl>
);

export function Products() {
  const s = usePullback({ wide: [0.5, 0.45], tall: [0.42, 0.4] });
  return (
    <section className="products">
      <div className="scene" ref={s.section as React.RefObject<HTMLDivElement>}>
        <span className="anchor" id="products" />
        <div className="stage" ref={s.stage}>
          <div className="shelf" ref={s.group}>
            <div className="shelf-main" ref={s.slot}>
              <div className="live-only fill"><Clip name="gold" width={1280} height={886} covered={s.covered} /></div>
              <div className="still fill" ref={s.still}>
                <Pic name="gold" widths={[800, 1600]} width={1600} height={1109} sizes="100vw" alt="A gold temple necklace and matching earrings set with red stones, on black glass." />
              </div>
            </div>
            <Pic className="shelf-a" name="weave" widths={[555]} width={555} height={554} sizes="(max-width: 800px) 50vw, 30vw" alt="Close view of the silver and gold weaving at the end of a blue saree." />
            <Pic className="shelf-b" name="kalash" widths={[600, 1000]} width={1000} height={1292} sizes="(max-width: 800px) 50vw, 30vw" alt="A coconut and mango leaves on a pot wrapped in red printed cloth, for a pooja." />
          </div>
          <div className="band live-only" ref={s.band} />
          <div className="shelf-text">
            <h2>Products</h2>
            <p>For jewellers, saree shops and anyone who sells on a phone screen. Gold is lit slowly, one strip of light at a time, so it looks like gold.</p>
            {facts}
          </div>
        </div>
      </div>
      <div className="below">{facts}</div>
    </section>
  );
}
