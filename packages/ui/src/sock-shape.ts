import type { SockLength } from "@abnv/shared";

/** Where the top of the leg starts for each sock length (in the 0–240 tall sock space). */
const LEG_TOP: Record<SockLength, number> = {
  KNEE: 6,
  CALF: 40,
  CREW: 72,
  ANKLE: 122,
  NO_SHOW: 150,
};

export interface SockGeometry {
  legTop: number;
  outline: string;
  cuff: { y: number; height: number } | null;
  viewBox: string;
}

/**
 * The sock is drawn as one closed path: a leg running down the left, a heel at the bottom
 * left and a foot ending in a rounded toe on the right.
 */
export function sockGeometry(length: SockLength): SockGeometry {
  const legTop = LEG_TOP[length];
  const outline = [
    `M58 ${legTop}`,
    `L124 ${legTop}`,
    "L124 150",
    "Q124 166 142 169",
    "L178 175",
    "Q204 180 202 206",
    "Q200 234 172 234",
    "L88 234",
    "Q50 234 50 198",
    "L58 " + legTop,
    "Z",
  ].join(" ");
  const cuff = length === "NO_SHOW" ? null : { y: legTop, height: length === "ANKLE" ? 16 : 24 };
  const top = Math.max(0, legTop - 8);
  return { legTop, outline, cuff, viewBox: `36 ${top} 182 ${246 - top}` };
}
