export type ClassId = "basics" | "strength" | "conditioning" | "clay";
export type Level = "Beginner" | "Regular" | "All levels";
export type Slot = { id: string; day: number; start: number; type: ClassId; level: Level; women: boolean };

export const classes: Record<ClassId, { name: string; minutes: number; batch: number }> = {
  basics: { name: "Barbell basics", minutes: 60, batch: 8 },
  strength: { name: "Barbell strength", minutes: 75, batch: 10 },
  conditioning: { name: "Conditioning", minutes: 45, batch: 16 },
  clay: { name: "Clay wrestling", minutes: 90, batch: 12 },
};

export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

// start time, class, level (b, r or a), and w for a women-only batch
const week = [
  "6:00 strength r, 7:30 conditioning a, 10:45 basics b w, 17:30 basics b, 18:30 clay b, 20:15 strength r",
  "6:00 clay r, 7:30 basics b, 10:45 conditioning a w, 17:30 conditioning a, 18:30 strength r, 20:15 basics b",
  "6:00 strength r, 7:30 conditioning a, 10:45 strength r w, 17:30 basics b, 18:30 clay b, 20:15 strength r",
  "6:00 clay r, 7:30 basics b, 10:45 clay b w, 17:30 conditioning a, 18:30 strength r, 20:15 conditioning a",
  "6:00 strength r, 7:30 conditioning a, 10:45 basics b w, 17:30 basics b, 18:30 clay r, 20:15 strength r",
  "7:00 clay b, 9:00 strength r, 11:00 basics b, 16:15 clay b w, 18:15 conditioning a",
  "7:30 conditioning a, 8:45 basics b, 10:00 clay b",
];
const levels: Record<string, Level> = { b: "Beginner", r: "Regular", a: "All levels" };

export const slots: Slot[] = week.flatMap((line, day) =>
  line.split(", ").map((entry) => {
    const [time, type, level, women] = entry.split(" ");
    const [h, m] = time.split(":").map(Number);
    return { id: `${day}-${time}`, day, start: h * 60 + m, type: type as ClassId, level: levels[level], women: women === "w" };
  }),
);

export const clock = (min: number) => {
  const h = Math.floor(min / 60);
  return `${h % 12 || 12}:${String(min % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};
