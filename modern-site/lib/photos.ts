/** Photos from Unsplash, resized and served from this site. Sources are listed in public/photos/SOURCES.md. */
export const photos = {
  "plated-dinner": { width: 1600, height: 1067, alt: "A plated dish on a restaurant table with wine glasses" },
  "curry-bowls": { width: 960, height: 1280, alt: "Curries and rice in serving bowls" },
  "dining-room": { width: 960, height: 640, alt: "A dark restaurant dining room" },
  "cafe": { width: 1600, height: 1200, alt: "A bright café with wooden tables" },
  "wrench": { width: 1600, height: 1200, alt: "A mechanic’s hands using a spanner in an engine bay" },
  "engine": { width: 960, height: 540, alt: "Belts and pulleys on an engine" },
  "oil-change": { width: 1600, height: 1067, alt: "A mechanic pouring oil into an engine" },
  "tool-wall": { width: 960, height: 640, alt: "A workshop wall covered in tools" },
  "stoneware-cups": { width: 1600, height: 1067, alt: "Speckled stoneware cups on a white shelf" },
  "stoneware-plates": { width: 960, height: 640, alt: "Blue and black stoneware plates on a wooden shelf" },
  "stoneware-vases": { width: 960, height: 640, alt: "Three grey vases against a dark wall" },
  "potted-plant": { width: 960, height: 639, alt: "A succulent in a mint green pot" },
  "long-hair": { width: 1600, height: 1068, alt: "A person with long hair seen from behind against a pink wall" },
  "salon-chairs": { width: 1600, height: 1067, alt: "Three pink chairs in front of a salon mirror" },
  "towel-tulips": { width: 960, height: 640, alt: "A rolled towel, a lotion bottle and pink tulips" },
  "order-floor": { width: 1600, height: 1067, alt: "Yellow crates stacked across a warehouse floor" },
  "parcel": { width: 960, height: 1200, alt: "A parcel being handed over" },
  "pallet-racks": { width: 1600, height: 1065, alt: "Boxes on tall warehouse racks" },
  "warehouse-aisle": { width: 960, height: 1280, alt: "An aisle between full warehouse shelves" },
  "shop-counter": { width: 1600, height: 1068, alt: "A customer paying by phone at a shop counter" },
  "desk-work": { width: 1600, height: 1068, alt: "Two people working through papers beside their laptops" },
  "clothes-shop": { width: 1600, height: 1068, alt: "A small clothing shop with rails and folded shirts" },
  "engine-bay": { width: 1600, height: 900, alt: "A mechanic leaning over an open engine bay" },
} as const;

export type PhotoName = keyof typeof photos;
