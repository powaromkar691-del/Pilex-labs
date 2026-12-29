"use client";

import { ArrowRight, ExternalLink, MousePointer2 } from "lucide-react";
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
          <h1>Tubes</h1>
          <h2>Cursor</h2>
        </div>

        <div className="tubes-entry-actions">
          <p>
            Move your cursor to interact with the 3D tubes. Click anywhere to
            randomize the neon colours.
          </p>

          <div className="tubes-entry-links">
            <LightBeamButton type="button" onClick={enterStudio}>
              <span>Let’s go</span>
              <ArrowRight size={17} />
            </LightBeamButton>

            <a
              href="https://www.framer.com/@kevin-levron/"
              target="_blank"
              rel="noreferrer"
              className="tubes-entry-original"
              onClick={(event) => event.stopPropagation()}
            >
              <span>Original Concept</span>
              <ExternalLink size={16} />
            </a>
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
