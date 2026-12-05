import { RotateCcw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { AdminUserFilter, AdminUserSearchField } from "./api";

const FILTERS: Array<{ value: AdminUserFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "verified", label: "Verified" },
  { value: "unverified", label: "Unverified" },
  { value: "banned", label: "Banned" },
];

export function UserToolbar({
  search,
  searchField,
  filter,
  onSearchChange,
  onSearchFieldChange,
  onFilterChange,
  onReset,
}: {
  search: string;
  searchField: AdminUserSearchField;
  filter: AdminUserFilter;
  onSearchChange: (value: string) => void;
  onSearchFieldChange: (value: AdminUserSearchField) => void;
  onFilterChange: (value: AdminUserFilter) => void;
  onReset: () => void;
}) {
  const changed = search.trim().length > 0 || filter !== "all";
  return (
    <div className="grid gap-3 rounded-2xl border border-[var(--sn-border)] bg-[var(--sn-surface-muted)]/40 p-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={`Search by ${searchField}`}
            aria-label={`Search users by ${searchField}`}
            className="h-9 pr-9 pl-9 md:text-sm"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
        <select
          value={searchField}
          onChange={(event) =>
            onSearchFieldChange(event.target.value as AdminUserSearchField)
          }
          aria-label="Search field"
          className="h-9 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="email">Email</option>
          <option value="name">Name</option>
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-medium text-muted-foreground">
          Show
        </span>
        {FILTERS.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={filter === option.value ? "default" : "outline"}
            aria-pressed={filter === option.value}
            onClick={() => onFilterChange(option.value)}
            className="h-8"
          >
            {option.label}
          </Button>
        ))}
        {changed ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={onReset}
            className="ml-auto h-8 text-muted-foreground"
          >
            <RotateCcw />
            Reset
          </Button>
        ) : null}
      </div>
    </div>
  );
}
