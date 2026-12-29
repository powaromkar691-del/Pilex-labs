"use client";

import { ArrowRight, MousePointer2 } from "lucide-react";
import type { MouseEvent } from "react";
import { LightBeamButton } from "@/components/LightBeamButton";
import { TubesBackground } from "@/components/TubesBackground";
import { FuzzyText } from "@/components/FuzzyText";

export function StudioEntry() {
  const enterStudio = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    window.location.assign("/home");
  };

  return (
    <TubesBackground className="entry-screen tubes-entry">
      <div className="tubes-entry-content">
        <div className="tubes-entry-heading">
          <h1 className="tubes-entry-fuzzy-title">
            <span className="tubes-entry-sr-only">Knotframe</span>
            <FuzzyText
              fontSize="clamp(37px, 10.8vw, 112px)"
              fontWeight={900}
              fontFamily="Manrope"
              color="#FFFFFF"
              enableHover
              baseIntensity={0.075}
              hoverIntensity={0.32}
              fuzzRange={18}
              fps={30}
              direction="both"
              transitionDuration={180}
              clickEffect
              className="tubes-entry-fuzzy-wordmark"
            >
              KNOTFRAME
            </FuzzyText>
          </h1>
          <h2>Studio</h2>
        </div>

        <div className="tubes-entry-actions">
          <p>
            Knotframe Studio designs business websites, custom software and workflow
            automation for businesses across Maharashtra and India. Move your cursor
            to explore the 3D tubes.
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
