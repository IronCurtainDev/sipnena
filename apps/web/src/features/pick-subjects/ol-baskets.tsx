import { Check } from "lucide-react";

export interface OlBasketGroup {
  id: "basket1" | "basket2" | "basket3";
  title: string;
  subtitle: string;
  options: Array<{ id: string; label: string }>;
}

export const OL_CORE_SUBJECTS: Array<{ id: string; label: string }> = [
  { id: "ol-maths", label: "Mathematics" },
  {
    id: "ol-science",
    label: "Science",
  },
  {
    id: "ol-first",
    label: "First Language",
  },
  {
    id: "ol-english",
    label: "English Language",
  },
  { id: "ol-history", label: "History" },
  { id: "ol-religion", label: "Religion" },
];

export const OL_BASKET_GROUPS: OlBasketGroup[] = [
  {
    id: "basket1",
    title: "Category I (Basket 1)",
    subtitle: "Pick 1 Commerce, Civic, Geography, or 2nd Language subject",
    options: [
      {
        id: "commerce",
        label: "Business & Accounting",
      },
      {
        id: "civic",
        label: "Civic Education",
      },
      {
        id: "geography",
        label: "Geography",
      },
      {
        id: "second-lang",
        label: "2nd National Language",
      },
    ],
  },
  {
    id: "basket2",
    title: "Category II (Basket 2)",
    subtitle: "Pick 1 Aesthetic or Literature subject",
    options: [
      { id: "art", label: "Art" },
      { id: "dancing", label: "Dancing" },
      {
        id: "music",
        label: "Eastern / Western Music",
      },
      {
        id: "lit",
        label: "Appreciation of Literature",
      },
    ],
  },
  {
    id: "basket3",
    title: "Category III (Basket 3)",
    subtitle: "Pick 1 Technical or Practical subject",
    options: [
      {
        id: "ict",
        label: "ICT",
      },
      {
        id: "health",
        label: "Health & Physical Ed.",
      },
      {
        id: "agri",
        label: "Agriculture & Food Tech",
      },
      {
        id: "home-ec",
        label: "Home Economics",
      },
    ],
  },
];

interface OlBasketsPickerProps {
  baskets: { basket1: string; basket2: string; basket3: string };
  onSelectBasket: (
    basketId: "basket1" | "basket2" | "basket3",
    optionId: string,
  ) => void;
}

export function OlBasketsPicker({
  baskets,
  onSelectBasket,
}: OlBasketsPickerProps) {
  const coreTitle = "Compulsory Core Subjects (6)";
  const includedLabel = "Included";

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-olive)]/50 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-[var(--sn-primary)]">
            {coreTitle}
          </h2>
          <span className="rounded-full bg-[var(--sn-primary)] px-2.5 py-0.5 text-xs font-bold text-white">
            {includedLabel}
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {OL_CORE_SUBJECTS.map((sub) => (
            <div
              key={sub.id}
              className="flex items-center gap-2 rounded-xl border border-[var(--sn-border)] bg-white px-2.5 py-2"
            >
              <Check className="h-3.5 w-3.5 shrink-0 text-[var(--sn-primary)] stroke-[2.5]" />
              <p className="truncate text-xs font-bold text-[var(--sn-text-main)]">
                {sub.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {OL_BASKET_GROUPS.map((group) => {
        const chosen = baskets[group.id];
        return (
          <div
            key={group.id}
            className="rounded-2xl border border-slate-200 bg-white p-3.5"
          >
            <h3 className="text-sm font-extrabold text-[var(--sn-text-main)]">
              {group.title}
            </h3>
            <p className="text-xs text-[var(--sn-text-muted)]">
              {group.subtitle}
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {group.options.map((opt) => {
                const isSelected = chosen === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectBasket(group.id, opt.id)}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                      isSelected
                        ? "border-2 border-[var(--sn-primary)] bg-[var(--sn-surface-selected)]"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <p className="truncate text-xs font-bold text-[var(--sn-text-main)]">
                      {opt.label}
                    </p>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[var(--sn-primary)] stroke-[3]" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
