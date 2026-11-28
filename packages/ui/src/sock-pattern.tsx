import type { SockPattern as SockPatternName } from "@abnv/shared";

interface SockPatternProps {
  id: string;
  pattern: SockPatternName;
  base: string;
  accent: string;
}

const HEART = "M8 14 L2 8 A3.4 3.4 0 0 1 8 3.6 A3.4 3.4 0 0 1 14 8 Z";
const STAR = "M9 1 L11.3 6.4 L17 6.8 L12.6 10.4 L14 16 L9 13 L4 16 L5.4 10.4 L1 6.8 L6.7 6.4 Z";

function PatternMarks({ pattern, accent }: { pattern: SockPatternName; accent: string }) {
  switch (pattern) {
    case "SOLID":
      return null;
    case "STRIPES":
      return <rect x="0" y="0" width="28" height="12" fill={accent} />;
    case "DOTS":
      return (
        <>
          <circle cx="7" cy="7" r="4" fill={accent} />
          <circle cx="21" cy="21" r="4" fill={accent} />
        </>
      );
    case "ZIGZAG":
      return (
        <polyline
          points="0,20 7,8 14,20 21,8 28,20"
          fill="none"
          stroke={accent}
          strokeWidth="5"
          strokeLinejoin="round"
        />
      );
    case "CHECKS":
      return (
        <>
          <rect x="0" y="0" width="14" height="14" fill={accent} />
          <rect x="14" y="14" width="14" height="14" fill={accent} />
        </>
      );
    case "ARGYLE":
      return (
        <>
          <path d="M14 0 L28 14 L14 28 L0 14 Z" fill={accent} />
          <path
            d="M0 0 L28 28 M28 0 L0 28"
            stroke="#ffffff"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
        </>
      );
    case "HEARTS":
      return (
        <>
          <path d={HEART} fill={accent} />
          <path d={HEART} fill={accent} transform="translate(14 14)" />
        </>
      );
    case "STARS":
      return (
        <>
          <path d={STAR} fill={accent} transform="scale(0.8)" />
          <path d={STAR} fill={accent} transform="translate(14 14) scale(0.7)" />
        </>
      );
  }
}

/** An SVG <pattern> tile: the base colour plus the motif in the accent colour. */
export function SockPattern({ id, pattern, base, accent }: SockPatternProps) {
  return (
    <pattern id={id} width="28" height="28" patternUnits="userSpaceOnUse">
      <rect width="28" height="28" fill={base} />
      <PatternMarks pattern={pattern} accent={accent} />
    </pattern>
  );
}
