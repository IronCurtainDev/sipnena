import { useQuery } from "@tanstack/react-query";
import { RefreshCw, SearchX, Users } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { EmptyState } from "@/components/app/empty-state";
import { Feedback } from "@/components/app/feedback";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAccess } from "@/features/access/use-access";
import {
  listAdminUsers,
  type AdminUserFilter,
  type AdminUserSearchField,
} from "./api";
import { CreateUserDialog } from "./create-user-dialog";
import { useRowAction } from "./use-row-action";
import { UserTable } from "./user-table";
import { UserToolbar } from "./user-toolbar";

export function UserManagement({ currentUserId }: { currentUserId: string }) {
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState("");
  const [searchField, setSearchField] = useState<AdminUserSearchField>("email");
  const [filter, setFilter] = useState<AdminUserFilter>("all");
  const deferredSearch = useDeferredValue(search);
  const users = useQuery({
    queryKey: [
      "admin",
      "users",
      { offset, search: deferredSearch, searchField, filter },
    ],
    queryFn: () =>
      listAdminUsers({
        offset,
        search: deferredSearch,
        searchField,
        filter,
      }),
    placeholderData: (previous) => previous,
  });
  const action = useRowAction();
  const { can, isSuperAdmin } = useAccess();
  const activeFilters = search.trim().length > 0 || filter !== "all";

  const resetPaging = (change: () => void) => {
    change();
    setOffset(0);
  };
  const resetFilters = () =>
    resetPaging(() => {
      setSearch("");
      setFilter("all");
    });

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="text-base font-semibold">User management</h2>
          <p className="text-sm text-muted-foreground">
            {users.data
              ? `${users.data.total} ${
                  users.data.total === 1 ? "account" : "accounts"
                }${activeFilters ? " match your filters" : ""}`
              : "Search, review, and manage accounts that can sign in."}
            {users.isFetching && users.data ? " · Updating…" : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void users.refetch()}
            disabled={users.isFetching}
          >
            <RefreshCw />
            Refresh
          </Button>
          {can("user:create") && <CreateUserDialog action={action} />}
        </div>
      </div>

      <UserToolbar
        search={search}
        searchField={searchField}
        filter={filter}
        onSearchChange={(value) => resetPaging(() => setSearch(value))}
        onSearchFieldChange={(value) =>
          resetPaging(() => setSearchField(value))
        }
        onFilterChange={(value) => resetPaging(() => setFilter(value))}
        onReset={resetFilters}
      />

      <Feedback error={action.error} message={action.message} />

      {users.isPending ? (
        <Skeleton className="h-56 w-full rounded-xl" />
      ) : users.isError ? (
        <Feedback error={users.error} />
      ) : !users.data.users.length ? (
        <EmptyState
          icon={activeFilters ? SearchX : Users}
          title={activeFilters ? "No matching users." : "No users yet."}
          description={
            activeFilters
              ? "Try a different name, email, or status filter."
              : "Create the first account to get started."
          }
          action={
            activeFilters ? (
              <Button variant="outline" size="sm" onClick={resetFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <UserTable
          users={users.data.users}
          total={users.data.total}
          offset={offset}
          currentUserId={currentUserId}
          action={action}
          can={can}
          isSuperAdmin={isSuperAdmin}
          isFetching={users.isFetching}
          onOffsetChange={setOffset}
        />
      )}
    </section>
  );
}
