import { SEAL_REFERENCE } from "@/lib/scoring/params";
import { CATEGORIES, type Category } from "@/lib/scoring/types";

export const CATEGORY_NAMES: Record<Category, string> = {
  building: "Building",
  community: "Community",
  governance: "Governance",
  stewardship: "Stewardship",
};

export function CategoryBars({ byCategory }: { byCategory: Record<Category, number> }) {
  return (
    <dl className="bars">
      {CATEGORIES.map((c, i) => (
        <div key={c} className="bar-row">
          <dt>{CATEGORY_NAMES[c]}</dt>
          <dd className="track" aria-hidden="true">
            <i style={{ width: `${Math.min(100, (byCategory[c] / SEAL_REFERENCE) * 100)}%`, background: `var(--seal${i + 1})` }} />
          </dd>
          <dd className="num">{byCategory[c].toFixed(1)}</dd>
        </div>
      ))}
    </dl>
  );
}
