"use client";

import { MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { WHATSAPP } from "@/lib/site";

type Panel = typeof import("@/components/ChatPanel").ChatPanel;

/** The floating chat button. The chat itself loads the first time someone opens it. */
export function ChatHelper() {
  const [open, setOpen] = useState(false);
  const [Panel, setPanel] = useState<Panel | null>(null);
  const [failed, setFailed] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const used = useRef(false);
  const page = /^\/products\/([^/]+)/.exec(usePathname())?.[1];

  const show = () => {
    used.current = true;
    setOpen(true);
    if (!Panel) import("@/components/ChatPanel").then((m) => setPanel(() => m.ChatPanel)).catch(() => { setOpen(false); setFailed(true); });
  };

  // Give the keyboard back to the button once the chat has closed.
  useEffect(() => { if (!open && used.current) launcher.current?.focus({ preventScroll: true }); }, [open]);

  if (failed) return <a className="chat-open" href={WHATSAPP} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={24} /><span>Chat on WhatsApp</span></a>;
  return (
    <>
      <button ref={launcher} type="button" className="chat-open" hidden={open && !!Panel} aria-haspopup="dialog" aria-expanded={open} onClick={show}>
        <MessageCircle size={24} aria-hidden="true" /><span>Ask Sutradhar</span>
      </button>
      {Panel ? <Panel open={open} page={page} onClose={() => setOpen(false)} /> : null}
    </>
  );
}
