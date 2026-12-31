import type {Metadata,Viewport} from "next";
import "./styles/light-beam.css";
import "./styles/intro.css";
import {StudioEntry} from "@/components/StudioEntry";

export const metadata:Metadata={
  title:{absolute:"Knotframe Studio | Websites, Business Software & Automation"},
  description:"Knotframe Studio designs business websites, custom software and workflow automation for growing businesses in Maharashtra and across India.",
  alternates:{canonical:"/"},
  openGraph:{
    title:"Knotframe Studio | Websites, Business Software & Automation",
    description:"Thoughtful websites, practical business software and connected workflows.",
    url:"/",
    type:"website"
  },
  twitter:{
    card:"summary",
    title:"Knotframe Studio",
    description:"Websites, custom business software and workflow automation."
  }
};

export const viewport:Viewport={themeColor:"#050a14"};

export default function EntryPage(){return <main><StudioEntry/></main>;}
