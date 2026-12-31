import { faqs } from "@/lib/pricing";

export function Faq({ only }: { only?: string[] }) {
  const items = only ? only.map((q) => faqs.find((f) => f.q === q)!) : faqs;
  return <div>{items.map((item) => <details key={item.q} name="faq"><summary><span>{item.q}</span><i aria-hidden="true" /></summary><p>{item.a}</p></details>)}</div>;
}
