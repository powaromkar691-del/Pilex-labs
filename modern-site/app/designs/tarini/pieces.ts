export type Metal = "gold" | "silver";
export type Piece = {
  id: string; name: string; marathi: string; photo: string; w: number; h: number; sizes: [number, number];
  lining: "rani" | "ivory"; alt: string; metal: Metal; purity: string; grams: number; ready: string; note: string; price: string;
  worn: "Neck" | "Ears" | "Hands"; occasions: string[];
};

export const occasions = ["Wedding", "Engagement", "Festival", "Everyday"] as const;
export const worn = ["Neck", "Ears", "Hands"] as const;

export const pieces: Piece[] = [
  { id: "kamal", name: "Kamal necklace and earrings", marathi: "कमळ हार", photo: "necklace", w: 1600, h: 900, sizes: [800, 1600], lining: "rani", alt: "Gold necklace of small lotus flowers and red stones with matching earrings, laid on pink cloth", metal: "gold", purity: "22K gold", grams: 48.6, ready: "5 weeks", note: "Cord at the back adjusts from 14 to 17 inches.", price: "₹6,72,800", worn: "Neck", occasions: ["Wedding", "Festival"] },
  { id: "koyari", name: "Koyari jhumka", marathi: "कोयरी झुमके", photo: "jhumka", w: 1060, h: 1210, sizes: [640, 1060], lining: "rani", alt: "Pair of gold jhumka earrings with a mango-shaped top, on pink cloth", metal: "gold", purity: "22K gold", grams: 16.2, ready: "4 weeks", note: "Chain over the ear takes the weight.", price: "₹2,28,300", worn: "Ears", occasions: ["Wedding", "Festival"] },
  { id: "bangdi", name: "Twist bangles, set of five", marathi: "बांगड्या", photo: "bangles", w: 1100, h: 876, sizes: [640, 1100], lining: "ivory", alt: "Stack of five twisted gold bangles set with small white stones", metal: "gold", purity: "22K gold", grams: 61, ready: "3 weeks", note: "About 12.2 g each. Sizes 2.4 to 2.8.", price: "₹8,29,400", worn: "Hands", occasions: ["Wedding", "Everyday"] },
  { id: "jali", name: "Jali necklace and drops", marathi: "जाळी हार", photo: "bust", w: 1100, h: 1195, sizes: [640, 1100], lining: "rani", alt: "Gold lattice necklace on an ivory stand with a pair of slim drop earrings", metal: "gold", purity: "22K gold", grams: 32.4, ready: "4 weeks", note: "Lies flat under a saree or kurta.", price: "₹4,52,500", worn: "Neck", occasions: ["Engagement", "Festival"] },
  { id: "chandi", name: "Pearl jhumka", marathi: "चांदीचे झुमके", photo: "silver", w: 1100, h: 928, sizes: [640, 1100], lining: "ivory", alt: "Silver jhumka earrings with a gold-washed band and small pearl drops, on white embroidered cloth", metal: "silver", purity: "925 silver", grams: 24, ready: "In the shop", note: "Band is gold washed, not solid gold.", price: "₹6,800", worn: "Ears", occasions: ["Festival", "Everyday"] },
  { id: "gulabi", name: "Gulabi ring", marathi: "गुलाबी अंगठी", photo: "ring", w: 1000, h: 810, sizes: [640, 1000], lining: "ivory", alt: "Rose gold ring with a rectangular pink stone", metal: "gold", purity: "18K rose gold", grams: 3.4, ready: "2 weeks", note: "Made in Indian sizes 8 to 22.", price: "₹58,000", worn: "Hands", occasions: ["Engagement", "Everyday"] },
  { id: "kada", name: "Stone kada, pair", marathi: "कडे", photo: "kada", w: 1100, h: 717, sizes: [640, 1100], lining: "rani", alt: "Pair of wide gold kada bracelets set with clear and honey-coloured stones, on pink cloth", metal: "gold", purity: "22K gold", grams: 33.1, ready: "6 weeks", note: "Gold weight only. With stones, 38.5 g.", price: "₹4,97,000", worn: "Hands", occasions: ["Wedding", "Engagement"] },
];

export const src = (p: string, w: number) => `/designs/tarini/${p}-${w}.webp`;
