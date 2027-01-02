export type Flavour = "mango" | "chocolate" | "strawberry" | "pistachio" | "pineapple";

/** Sample prices for one kilo, in rupees. */
export const flavours: { id: Flavour; name: string; perKg: number; note: string; icing: "dark" | "white"; nuts: boolean }[] = [
  { id: "mango", name: "Ratnagiri mango", perKg: 900, note: "Mango pulp glaze over vanilla sponge and fresh cream.", icing: "dark", nuts: false },
  { id: "chocolate", name: "Dark chocolate", perKg: 850, note: "Cocoa sponge, 54% chocolate ganache.", icing: "white", nuts: false },
  { id: "strawberry", name: "Strawberry", perKg: 950, note: "Mahabaleshwar berries from December to March, our own frozen pulp after that.", icing: "white", nuts: false },
  { id: "pistachio", name: "Pista and cardamom", perKg: 1100, note: "Contains nuts. Ground pista in the sponge and the glaze.", icing: "dark", nuts: true },
  { id: "pineapple", name: "Pineapple", perKg: 750, note: "Cooked pineapple between layers of fresh cream.", icing: "dark", nuts: false },
];

/** `notice` is the hours we need before collection. */
export const sizes: { kg: number; label: string; serves: string; across: string; notice: number }[] = [
  { kg: 0.5, label: "½ kg", serves: "4 to 5", across: "15 cm", notice: 24 },
  { kg: 1, label: "1 kg", serves: "8 to 10", across: "20 cm", notice: 24 },
  { kg: 1.5, label: "1½ kg", serves: "12 to 15", across: "23 cm", notice: 24 },
  { kg: 2, label: "2 kg", serves: "16 to 20", across: "25 cm", notice: 24 },
  { kg: 3, label: "3 kg", serves: "25 to 30", across: "30 cm", notice: 48 },
];

export const slots = [
  { id: "11", start: 11, label: "11 am to 1 pm" },
  { id: "16", start: 16, label: "4 to 6 pm" },
  { id: "18", start: 18, label: "6 to 8:30 pm" },
];

export const DELIVERY = 80;
export const LETTERS = 30;

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
export const cakePrice = (perKg: number, kg: number) => Math.round((perKg * (kg === 0.5 ? 0.55 : kg)) / 10) * 10;

/** A Date whose UTC fields read as the clock in Kolhapur, whatever the visitor's own time zone. */
export const kolhapurNow = () => new Date(Date.now() + 5.5 * 3600_000);
export const HOUR = 3600_000;
export const isMonday = (d: Date) => d.getUTCDay() === 1;
