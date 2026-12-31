import type { PhotoName } from "@/lib/photos";

export type Template = {
  id: "serein" | "torque" | "formfield" | "morrow" | "northline";
  name: string;
  category: string;
  kind: string;
  description: string;
  headline: string;
  sub: string;
  cta: string;
  pages: string[];
  features: string[];
  /** The opening photo, then three more. */
  photos: [PhotoName, PhotoName, PhotoName, PhotoName];
};

export const templates: Template[] = [
  { id: "serein", name: "Serein House", category: "Hospitality", kind: "Restaurant or café", description: "An editorial restaurant site built around atmosphere, menus and reservations.", headline: "A slower kind of dining.", sub: "A seasonal kitchen in Kolhapur", cta: "Reserve a table", pages: ["Home", "Our story", "Menu", "Private dining", "Contact"], features: ["Seasonal menu presentation", "Reservation enquiry path", "Location and opening hours", "Story-led editorial sections"], photos: ["plated-dinner", "curry-bowls", "dining-room", "cafe"] },
  { id: "torque", name: "Torque Works", category: "Automotive", kind: "Garage or service centre", description: "A confident, technical layout for workshops that need to explain services and earn trust.", headline: "Precision in every mile.", sub: "Service, repair and care for every car", cta: "Book a service", pages: ["Home", "Services", "Our workshop", "Service plans", "Contact"], features: ["Service category navigation", "Booking enquiry flow", "Workshop capability sections", "Trust and FAQ content"], photos: ["wrench", "engine", "oil-change", "tool-wall"] },
  { id: "formfield", name: "Form & Field", category: "Retail", kind: "Retail or e-commerce", description: "A product-first storefront concept with considered typography and clear shopping paths.", headline: "Objects for everyday rituals.", sub: "Thoughtful goods for the home", cta: "Shop the collection", pages: ["Home", "Shop", "Collections", "Our philosophy", "Contact"], features: ["Product category layouts", "Featured product storytelling", "Collection navigation", "Commerce-ready structure"], photos: ["stoneware-cups", "stoneware-plates", "potted-plant", "stoneware-vases"] },
  { id: "morrow", name: "Morrow Studio", category: "Wellness", kind: "Salon or wellness studio", description: "A calm appointment-led experience for salons, studios and personal care businesses.", headline: "Make space for yourself.", sub: "Hair, skin and a little quiet", cta: "Book your visit", pages: ["Home", "Treatments", "The studio", "Journal", "Contact"], features: ["Treatment and price sections", "Appointment enquiry path", "Team and studio story", "Mobile-first contact"], photos: ["long-hair", "salon-chairs", "towel-tulips", "potted-plant"] },
  { id: "northline", name: "Northline Supply", category: "Business", kind: "Distributor or wholesaler", description: "A structured B2B catalogue for suppliers with a focus on product discovery and enquiries.", headline: "Supply that keeps you moving.", sub: "Trade catalogue for growing businesses", cta: "Browse the catalogue", pages: ["Home", "Catalogue", "Industries", "About", "Enquire"], features: ["Product catalogue hierarchy", "Trade enquiry forms", "Specification-led product cards", "Download and contact paths"], photos: ["order-floor", "pallet-racks", "parcel", "warehouse-aisle"] },
];
