import { useId } from "react";
import type { SockArt as SockArtSpec, SockLength } from "@abnv/shared";
import { SockPattern } from "./sock-pattern.tsx";
import { sockGeometry } from "./sock-shape.ts";

export interface SockArtProps {
  art: SockArtSpec;
  length: SockLength;
  /** Mirror the sock so a pair can face each other. */
  flip?: boolean;
  outline?: string;
  className?: string;
  title?: string;
}

/** A bold, cartoon-style sock drawn from colours and a pattern — our stand-in for photos. */
export function SockArt({
  art,
  length,
  flip = false,
  outline = "#141414",
  className,
  title,
}: SockArtProps) {
  const uid = useId().replace(/:/g, "");
  const geometry = sockGeometry(length);
  const clipId = `sock-clip-${uid}`;
  const patternId = `sock-pattern-${uid}`;
  const shadeId = `sock-shade-${uid}`;

  return (
    <svg
      viewBox={geometry.viewBox}
      className={className}
      role="img"
      aria-label={title ?? "Sock illustration"}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={geometry.outline} />
        </clipPath>
        <SockPattern id={patternId} pattern={art.pattern} base={art.base} accent={art.accent} />
        <linearGradient id={shadeId} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.14" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0.12" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="260" height="260" fill={`url(#${patternId})`} />
        <ellipse cx="58" cy="222" rx="36" ry="30" fill={art.heelToe} />
        <ellipse cx="206" cy="206" rx="30" ry="40" fill={art.heelToe} />
        {geometry.cuff && (
          <g>
            <rect
              x="40"
              y={geometry.cuff.y}
              width="100"
              height={geometry.cuff.height}
              fill={art.cuff}
            />
            {[70, 82, 94, 106].map((x) => (
              <line
                key={x}
                x1={x}
                x2={x}
                y1={geometry.cuff!.y + 4}
                y2={geometry.cuff!.y + geometry.cuff!.height - 4}
                stroke="#000"
                strokeOpacity="0.16"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
          </g>
        )}
        <rect x="0" y="0" width="260" height="260" fill={`url(#${shadeId})`} />
      </g>

      <path
        d={geometry.outline}
        fill="none"
        stroke={outline}
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
