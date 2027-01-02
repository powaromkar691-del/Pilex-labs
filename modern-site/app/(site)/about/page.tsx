import type { Metadata } from "next";
import { BrandMark } from "@/components/BrandMark";
import { Closing } from "@/components/Closing";
import { PageHero } from "@/components/PageHero";
import { Photo } from "@/components/Photo";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title:"About the Studio",
  description:"Meet Knotframe Studio, an independent design and engineering practice in Kolhapur, Maharashtra, creating useful websites, business software and connected workflows.",
  alternates:{canonical:"/about/"},
  openGraph:{
    title:"About Knotframe Studio",
    description:"An independent design and engineering practice focused on useful digital experiences and business systems.",
    url:"/about/",
    type:"website"
  }
};

const steps = [
  ["Understand", "We understand the people, the existing process and the constraints before choosing the technology."],
  ["Choose", "Sometimes the right answer is a focused website. Sometimes it is a custom workflow. We pick the most useful one."],
  ["Build", "We build, document and improve the smallest solution that solves the real problem, and make it reliable enough to grow."],
];

export default function About() {
  return (
    <>
      <PageHero shape="knot" title="Design with intent. Engineering with purpose.">
        <p>Knotframe Studio is an independent design and engineering practice based in Kolhapur, Maharashtra. We make eight products: websites, business cards, automation and ERP software, each set up around the business that uses it.</p>
      </PageHero>
      <section className="section wrap meaning" aria-label="What the name means">
        <BrandMark className="meaning-mark" />
        <div>
          <figure className="meaning-pair"><div><Photo name="yarn" sizes="(min-width: 900px) 30vw, 94vw" alt="" /></div><Reveal><h2>A knot is the connection between people, information and tools.</h2></Reveal></figure>
          <figure className="meaning-pair"><div><Photo name="dark-facade" sizes="(min-width: 900px) 30vw, 94vw" alt="" /></div><Reveal><h2>A frame is the structure that makes a complicated idea understandable.</h2></Reveal></figure>
          <p className="lead">Our studio brings both together: thoughtful design, dependable engineering and software built around the way work actually happens.</p>
        </div>
      </section>
      <section className="sheet" aria-labelledby="questions">
        <div className="wrap"><h2 id="questions">Good work begins with good questions.</h2><ol className="steps">{steps.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}</ol></div>
      </section>
      <Closing title="Have a problem worth solving well?" text="Tell us what is getting in the way. A short message is enough to start." photo="page-sketch" />
    </>
  );
}
