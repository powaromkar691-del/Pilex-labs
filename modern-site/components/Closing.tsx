import { BeamLink } from "@/components/Beam";
import { Photo } from "@/components/Photo";
import type { PhotoName } from "@/lib/photos";
import { PHONE, WHATSAPP } from "@/lib/site";

export function Closing({ title, text, action = "Place an order", href = "/contact", photo = "yarn" }: { title: string; text: string; action?: string; href?: string; photo?: PhotoName }) {
  return (
    <section className="closing">
      <div className="closing-photo"><Photo name={photo} sizes="100vw" alt="" /></div>
      <div className="wrap closing-inner">
        <h2>{title}</h2>
        <div><p>{text}</p><div className="actions"><BeamLink href={href}>{action}</BeamLink><a className="link" href={WHATSAPP} target="_blank" rel="noreferrer">WhatsApp {PHONE}</a></div></div>
      </div>
    </section>
  );
}
