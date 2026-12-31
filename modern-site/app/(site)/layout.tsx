import type { Viewport } from "next";
import { SiteShell } from "@/components/SiteShell";

export const viewport: Viewport = {
  themeColor: "#000000",
};

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
