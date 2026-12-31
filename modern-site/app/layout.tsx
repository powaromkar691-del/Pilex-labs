import type {Metadata} from "next";

// This layout is shared by the entry screen and the main site, so it carries no
// styles. The entry screen imports styles/intro.css; the site imports styles/site.css.

const studioSchema={
  "@context":"https://schema.org",
  "@graph":[
    {
      "@type":"ProfessionalService",
      "@id":"https://knotframe-studio.onrender.com/#studio",
      name:"Knotframe Studio",
      url:"https://knotframe-studio.onrender.com/",
      description:"An independent design and engineering studio creating business websites, custom software and connected workflow automation.",
      telephone:"+919405685018",
      address:{
        "@type":"PostalAddress",
        addressLocality:"Kolhapur",
        addressRegion:"Maharashtra",
        addressCountry:"IN"
      },
      areaServed:[{"@type":"Country","name":"India"}],
      serviceType:[
        "Website design and development",
        "E-commerce website development",
        "Custom business software",
        "CRM and inventory management systems",
        "Workflow automation and integrations",
        "Business dashboards and analytics"
      ],
      knowsAbout:[
        "Website design and development",
        "E-commerce",
        "Custom CRM",
        "Inventory management",
        "Service management software",
        "Workflow automation",
        "AI enablement"
      ],
      contactPoint:{
        "@type":"ContactPoint",
        telephone:"+919405685018",
        contactType:"sales",
        availableLanguage:["English","Hindi","Marathi"]
      },
      sameAs:[
        "https://linkedin.com/in/omkarpowar1",
        "https://github.com/powaromkar691-del"
      ]
    },
    {
      "@type":"WebSite",
      "@id":"https://knotframe-studio.onrender.com/#website",
      url:"https://knotframe-studio.onrender.com/",
      name:"Knotframe Studio",
      publisher:{"@id":"https://knotframe-studio.onrender.com/#studio"},
      inLanguage:"en-IN"
    }
  ]
};

export const metadata:Metadata={
  metadataBase:new URL("https://knotframe-studio.onrender.com"),
  title:{
    default:"Knotframe Studio — Websites, Business Software & Automation",
    template:"%s | Knotframe Studio"
  },
  description:"Knotframe Studio designs responsive business websites, custom software and workflow automation for growing businesses in Maharashtra and across India.",
  alternates:{canonical:"/"},
  openGraph:{
    title:"Knotframe Studio — Websites, Business Software & Automation",
    description:"Thoughtful websites, practical business software and connected workflows.",
    type:"website",
    siteName:"Knotframe Studio",
    url:"/"
  },
  twitter:{
    card:"summary_large_image",
    title:"Knotframe Studio — Websites, Business Software & Automation",
    description:"Thoughtful digital experiences. Useful business systems."
  },
  referrer:"strict-origin-when-cross-origin",
  robots:{
    index:true,
    follow:true,
    googleBot:{
      index:true,
      follow:true,
      "max-image-preview":"large",
      "max-snippet":-1,
      "max-video-preview":-1
    }
  }
};

export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="en-IN" data-theme="dark" suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{__html:`try{var t=localStorage.getItem("knotframe-theme");document.documentElement.dataset.theme=t==="light"?"light":"dark"}catch(e){document.documentElement.dataset.theme="dark"}`}}/>
    </head>
    <body>
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(studioSchema)}}/>
      {children}
    </body>
  </html>;
}
