"use client";

import { Clip, Pic } from "./Clip";
import { usePullback } from "./pullback";

const sessions = (
  <ul className="sessions">
    <li><b>One or two people</b> 60 minutes, two outfits, 15 edited photos <span>₹4,500</span></li>
    <li><b>Family, up to eight</b> 90 minutes, 25 edited photos <span>₹7,500</span></li>
  </ul>
);

export function Portraits() {
  const s = usePullback({ wide: [0.4, 0], tall: [0.36, 0.2] });
  return (
    <section className="portraits">
      <div className="scene" ref={s.section as React.RefObject<HTMLDivElement>}>
        <span className="anchor" id="portraits" />
        <div className="stage" ref={s.stage}>
          <div className="trip" ref={s.group}>
            <div className="trip-main" ref={s.slot}>
              <div className="live-only fill"><Clip name="studio" width={1280} height={850} covered={s.covered} /></div>
              <div className="still fill" ref={s.still}>
                <Pic name="saree-blue" widths={[800, 1600]} width={1600} height={1063} sizes="100vw" alt="A woman in a blue saree with a gold border sits against a red cloth backdrop, white flowers in her hair." />
              </div>
            </div>
            <Pic className="trip-l" name="saree-purple" widths={[600, 1000]} width={1000} height={1500} sizes="(max-width: 800px) 50vw, 25vw" alt="Full-length portrait of a woman in a purple and gold saree on the same red backdrop." />
            <Pic className="trip-r" name="saree-black" widths={[600, 1000]} width={1000} height={1500} sizes="(max-width: 800px) 50vw, 25vw" alt="Full-length portrait of a woman in a black and silver saree on the same red backdrop." />
          </div>
          <div className="band live-only" ref={s.band} />
          <div className="trip-text">
            <h2>Portraits</h2>
            <p>One chair, one red cloth and one good light. Come alone, as a couple, or with all eight of the family.</p>
            {sessions}
          </div>
        </div>
      </div>
      <div className="below">{sessions}</div>
      <div className="outside">
        <Pic name="palace" widths={[800, 1600]} width={1600} height={1067} sizes="(max-width: 800px) 100vw, 64vw" alt="A woman in a red silk saree sits on the stone ledge of an old carved building in morning light." />
        <div>
          <h3>Or come outside</h3>
          <p>We like the first hour after sunrise, when the old stone is warm and the lanes are empty. The same session prices apply within 30 km of the studio, plus ₹1,500 for carrying the lights.</p>
          <p>Your photos are ready in 7 days. There is a mirror, a steam iron and a room to change in at the studio.</p>
        </div>
      </div>
    </section>
  );
}
