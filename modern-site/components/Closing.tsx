import { BeamLink } from "@/components/Beam";
import { PHONE, WHATSAPP } from "@/lib/site";

export function Closing({ title, text, action = "Place an order", href = "/contact" }: { title: string; text: string; action?: string; href?: string }) {
  return (
    <section className="closing">
      <div className="wrap closing-inner">
        <h2>{title}</h2>
        <div><p>{text}</p><div className="actions"><BeamLink href={href}>{action}</BeamLink><a className="link" href={WHATSAPP} target="_blank" rel="noreferrer">WhatsApp {PHONE}</a></div></div>
      </div>
    </section>
  );
}
