import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  History,
  Search as SearchIcon,
  Sparkles,
} from "lucide-react";
import { NenaLokaPortalShell } from "@/features/portal-shell/portal-shell";
import { useStudentCatalog } from "@/features/student/use-student-courses";
import { formatGrade, formatSubject } from "@/lib/i18n-common";
import { usePrototypeState } from "@/lib/prototype-state";
import {
  SEARCH_CATEGORY_LABELS,
  SEARCH_COPY,
  type SearchCategory,
} from "./strings";

const TOPIC_CHIPS = [
  "Science",
  "Mathematics",
  "English",
  "History",
  "ICT",
] as const;

const TABS: SearchCategory[] = [
  "All",
  "Lessons",
  "Past Papers",
  "Tutes",
  "Teachers",
];

export function GlobalSearchScreen() {
  const { state, update } = usePrototypeState();
  const copy = SEARCH_COPY;
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<SearchCategory>("All");
  const catalog = useStudentCatalog({
    search: query.trim() || undefined,
    limit: 50,
  });

  const results = useMemo(() => {
    if (tab !== "All" && tab !== "Lessons") return [];
    return (catalog.data?.data ?? []).map((course) => ({
      id: course.id,
      category: "Lessons" as const,
      title: course.title,
      subtitle: `${formatSubject("en", course.subject)} · ${formatGrade("en", course.grade)}`,
      to: "/student/courses/$courseId" as const,
      params: { courseId: course.id },
    }));
  }, [catalog.data?.data, tab]);

  const applyTopic = (term: string) => {
    const clean = term.split(" (")[0] ?? term;
    setQuery(clean);
    update((prev) => ({
      ...prev,
      recentSearches: [
        clean,
        ...prev.recentSearches.filter((x) => x !== clean),
      ].slice(0, 6),
    }));
  };

  return (
    <NenaLokaPortalShell title={copy.pageTitle} roleOverride="student">
      <section className="rounded-3xl border border-[var(--nl-border)] bg-white p-5 shadow-xs">
        <div className="relative">
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--nl-text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            className="w-full rounded-2xl border border-[var(--nl-border)] bg-[var(--nl-page-bg)]/50 py-3 pl-10 pr-4 text-sm font-semibold text-[var(--nl-text-main)] focus:border-[var(--nl-primary)] focus:outline-none"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {TABS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                tab === item
                  ? "bg-[var(--nl-primary)] text-white"
                  : "bg-[var(--nl-surface-muted)] text-[var(--nl-text-secondary)]"
              }`}
            >
              {SEARCH_CATEGORY_LABELS[item]}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 md:grid-cols-2">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-[var(--nl-text-muted)]">
              <span className="flex items-center gap-1">
                <History className="h-3.5 w-3.5" /> {copy.recentSearches}
              </span>
              {state.recentSearches.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    update((prev) => ({ ...prev, recentSearches: [] }))
                  }
                  className="text-xs font-semibold text-[var(--nl-primary)] hover:underline"
                >
                  {copy.clearBtn}
                </button>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {state.recentSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-[var(--nl-text-main)] hover:bg-[var(--nl-olive)]"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="flex items-center gap-1 text-xs font-bold text-[var(--nl-text-muted)]">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              <span>{copy.popularTopics}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {TOPIC_CHIPS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => applyTopic(topic)}
                  className="rounded-xl bg-[var(--nl-olive)] px-2.5 py-1 text-xs font-bold text-[var(--nl-primary)] hover:bg-[var(--nl-sage)]"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <p className="text-xs font-bold text-[var(--nl-text-secondary)]">
          {copy.showingPrefix} {results.length} {copy.resultsSuffix}{" "}
          {query ? `(${copy.forQueryPrefix} "${query}")` : ""}
        </p>

        {catalog.isLoading ? (
          <p className="text-sm text-[var(--nl-text-secondary)]">
            Searching courses…
          </p>
        ) : null}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {results.map((item) => {
            const Icon = BookOpen;
            return (
              <Link
                key={item.id}
                to={item.to}
                params={item.params}
                className="flex items-start gap-3 rounded-3xl border border-[var(--nl-border)] bg-white p-4 shadow-xs transition hover:border-[var(--nl-primary)]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--nl-olive)] text-[var(--nl-primary)]">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                    {SEARCH_CATEGORY_LABELS[item.category]}
                  </span>
                  <h3 className="mt-1 text-sm font-extrabold text-[var(--nl-text-main)]">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--nl-text-muted)]">
                    {item.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </NenaLokaPortalShell>
  );
}
