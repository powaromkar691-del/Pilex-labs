"use client";
import type {ReactNode} from "react";
import {motion, type HTMLMotionProps, type MotionStyle} from "framer-motion";
type Props = Omit<HTMLMotionProps<"button">, "children"> & {children:ReactNode;gradientColors?:[string,string,string]};
export function LightBeamButton({children,className="",gradientColors=["#e23b50","#f4b6a8","#e23b50"],...props}:Props){
  const beamStyle={ "--beam-a":gradientColors[0], "--beam-b":gradientColors[1], "--beam-c":gradientColors[2] } as MotionStyle;
  return <motion.button whileHover={{scale:1.03}} whileTap={{scale:.98}} className={"light-beam-button "+className} style={beamStyle} {...props}><span className="light-beam-inner">{children}</span></motion.button>;
}