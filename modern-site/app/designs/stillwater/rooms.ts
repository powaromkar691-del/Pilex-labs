import type { PhotoName } from "./Photo";

export type Room = {
  id: string; name: string; doors: string; photo: PhotoName; alt: string;
  /** Inside size in feet: along the front, then front to back. */
  size: [number, number]; outside: number; outsideName: string; front: string;
  bed: string; view: string; sleeps: number; includes: number; week: number; weekend: number; extras: string[];
};

/** Sample prices for one night. `weekend` covers Friday and Saturday nights. */
export const rooms: Room[] = [
  {
    id: "garden", name: "Garden Room", doors: "Rooms 4 and 5", photo: "room-garden",
    alt: "A low wooden bed with green cushions, and a wide window onto a walled garden",
    size: [20, 14], outside: 5, outsideName: "Verandah", front: "Garden",
    bed: "Queen bed, or two singles", view: "Looks onto the walled garden", sleeps: 2, includes: 2, week: 5200, weekend: 6400,
    extras: ["Coolest room in summer", "Desk by the window", "Walk-in shower", "No steps from the car"],
  },
  {
    id: "lake", name: "Lake Room", doors: "Rooms 1, 2 and 3", photo: "room-lake",
    alt: "A wide white bed against a teak panel, beside a tall curtained window",
    size: [20, 16], outside: 6, outsideName: "Verandah", front: "Lake",
    bed: "King bed", view: "Lake from the bed and verandah", sleeps: 3, includes: 2, week: 7400, weekend: 8900,
    extras: ["Upstairs, 14 steps", "Teak bed and wardrobe", "Walk-in shower", "Air conditioning"],
  },
  {
    id: "family", name: "Family Room", doors: "Rooms 6 and 7", photo: "room-family",
    alt: "A large room with two double beds, blue throws, easy chairs and a ceiling fan",
    size: [23, 20], outside: 6, outsideName: "Verandah", front: "Lake",
    bed: "King bed and a double", view: "Lake from the verandah", sleeps: 5, includes: 4, week: 9200, weekend: 11000,
    extras: ["Ground floor", "Bath and bucket for small children", "Fridge and kettle", "Air conditioning"],
  },
  {
    id: "boathouse", name: "The Boathouse", doors: "Room 8", photo: "room-boathouse",
    alt: "Sun through tall glass doors onto a wooden floor and a slatted bench",
    size: [30, 18], outside: 8, outsideName: "Deck", front: "Lake",
    bed: "King bed and a day bed", view: "On the water’s edge, away from the house", sleeps: 3, includes: 2, week: 11500, weekend: 13800,
    extras: ["Private deck with steps to a rowing boat", "60 m walk from the main house", "Bathtub", "Air conditioning"],
  },
];

export const extraGuest = 1500;
