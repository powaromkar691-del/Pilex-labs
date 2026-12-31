"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

/** The entry screen's light-beam button, as a link. */
export function BeamLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  const style = { "--beam-a": "#e23b50", "--beam-b": "#f4b6a8", "--beam-c": "#e23b50" } as CSSProperties;
  return <Link href={href} className={"light-beam-button beam-link " + className} style={style}><span className="light-beam-inner">{children}</span></Link>;
}
