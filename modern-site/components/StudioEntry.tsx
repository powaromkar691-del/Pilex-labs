"use client";

import { ArrowRight, MousePointer2 } from "lucide-react";
import type { MouseEvent } from "react";
import { LightBeamButton } from "@/components/LightBeamButton";
import { TubesBackground } from "@/components/TubesBackground";

export function StudioEntry() {
  const enterStudio = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    window.location.assign("/home");
  };

  return (
    <TubesBackground className="entry-screen tubes-entry">
      <div className="tubes-entry-content">
        <div className="tubes-entry-heading">
          <h1>Knotframe</h1>
          <h2>Studio</h2>
        </div>

        <div className="tubes-entry-actions">
          <p>
            Move your cursor or touch the screen to interact with the 3D tubes. Tap
            the background to randomize the neon colours.
          </p>

          <div className="tubes-entry-links">
            <LightBeamButton type="button" onClick={enterStudio}>
              <span>Let’s go</span>
              <ArrowRight size={17} />
            </LightBeamButton>

          </div>
        </div>

        <div className="tubes-entry-hint">
          <MousePointer2 size={22} />
          <span>CLICK TO RANDOMIZE</span>
        </div>
      </div>
    </TubesBackground>
  );
}
