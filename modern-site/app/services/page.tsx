import type { Metadata } from "next";

// The services page became the product range. Old links land here and are sent on, keeping their #section.
export const metadata: Metadata = {
  title: "Products",
  alternates: { canonical: "/products/" },
  robots: { index: false, follow: true },
};

export default function Services() {
  return (
    <>
      <meta httpEquiv="refresh" content="1;url=/products/" />
      <script dangerouslySetInnerHTML={{ __html: "location.replace('/products/'+location.hash)" }} />
      <p style={{ font: "18px/1.5 system-ui, sans-serif", padding: 32 }}>This page has moved to <a href="/products/">our products</a>.</p>
    </>
  );
}
