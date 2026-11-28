import type { CSSProperties } from "react";
import type { SockArt as SockArtSpec, SockLength } from "@abnv/shared";
import { SockArt } from "./sock-art.tsx";

export interface SockStackProps {
  art: SockArtSpec;
  length: SockLength;
  /** How many pairs are in the pack; up to three socks are fanned out. */
  count?: number;
  className?: string;
  title?: string;
}

const FAN = [
  { rotate: -10, x: -18, y: 4 },
  { rotate: 0, x: 0, y: 0 },
  { rotate: 10, x: 18, y: 4 },
];

/** A fan of socks for pack listings, or a single sock when count is 1. */
export function SockStack({ art, length, count = 1, className, title }: SockStackProps) {
  const shown = Math.min(3, Math.max(1, count));
  const fan = shown === 1 ? [FAN[1]] : shown === 2 ? [FAN[0], FAN[2]] : FAN;
  const wrapper: CSSProperties = {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: "100%",
  };

  return (
    <div className={className} style={wrapper} role="img" aria-label={title ?? "Sock pack"}>
      {fan.map((slot, index) => (
        <div
          key={index}
          style={{
            gridArea: "1 / 1",
            width: shown === 1 ? "100%" : "78%",
            transform: `translate(${slot.x}%, ${slot.y}%) rotate(${slot.rotate}deg)`,
            filter: index < fan.length - 1 ? "saturate(0.92) brightness(0.97)" : undefined,
          }}
        >
          <SockArt art={art} length={length} flip={index % 2 === 1} title={title} />
        </div>
      ))}
    </div>
  );
}
