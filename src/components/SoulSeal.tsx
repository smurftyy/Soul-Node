import { SEAL_REFERENCE } from "@/lib/scoring/params";
import { CATEGORIES, type Category } from "@/lib/scoring/types";

const R = 78;
const GAP = 0.07;
const START = -Math.PI / 2;
const TONES = ["var(--seal1)", "var(--seal2)", "var(--seal3)", "var(--seal4)"];

function point(r: number, a: number) {
  return [(100 + r * Math.cos(a)).toFixed(2), (100 + r * Math.sin(a)).toFixed(2)] as const;
}

function arc(a0: number, a1: number) {
  const [x0, y0] = point(R, a0);
  const [x1, y1] = point(R, a1);
  return `M${x0} ${y0}A${R} ${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
}

/**
 * The soul seal: one quarter ring per category, filled towards the seal
 * reference of 40 points. Its shape is unique to each soul's mix of activity.
 */
export function SoulSeal({
  byCategory,
  total,
  size = 200,
  label,
}: {
  byCategory: Record<Category, number>;
  total?: number;
  size?: number;
  label?: string;
}) {
  const quarter = Math.PI / 2;
  const sum = total ?? CATEGORIES.reduce((s, c) => s + byCategory[c], 0);
  const description = CATEGORIES.map((c) => `${c} ${byCategory[c].toFixed(1)}`).join(", ");
  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      role="img"
      aria-label={`Soul seal: ${description}`}
      className="seal"
    >
      {CATEGORIES.map((c, i) => {
        const a0 = START + i * quarter + GAP;
        const a1 = START + (i + 1) * quarter - GAP;
        const f = Math.min(1, byCategory[c] / SEAL_REFERENCE);
        return (
          <g key={c}>
            <path d={arc(a0, a1)} stroke="var(--sunk)" strokeWidth={18} fill="none" />
            {f > 0 && <path d={arc(a0, a0 + (a1 - a0) * f)} stroke={TONES[i]} strokeWidth={18} fill="none" />}
            {Array.from({ length: 12 }, (_, t) => {
              const a = a0 + ((a1 - a0) * t) / 11;
              const [x1, y1] = point(94, a);
              const [x2, y2] = point(t % 3 ? 97 : 100, a);
              return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--line)" strokeWidth={1.2} />;
            })}
          </g>
        );
      })}
      {label ? (
        <>
          <text x="100" y="99" textAnchor="middle" className="seal-total">
            {sum.toFixed(1)}
          </text>
          <text x="100" y="122" textAnchor="middle" className="seal-label">
            {label}
          </text>
        </>
      ) : (
        <circle cx="100" cy="100" r={sum > 0 ? 8 : 5} fill={sum > 0 ? "var(--accent)" : "var(--line)"} />
      )}
    </svg>
  );
}
