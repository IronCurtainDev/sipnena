import type { Item } from "@/data/courses";

/** API stores lesson items as JSON records; UI uses a discriminated Item union. */
export function itemsFromApi(
  items: Array<Record<string, unknown>> | undefined,
): Item[] {
  if (!items?.length) return [];
  return items.filter(isItemRecord).map((item) => item as Item);
}

export function itemsToApi(
  items: Item[] | undefined,
): Array<Record<string, unknown>> {
  if (!items?.length) return [];
  return items.map((item) => ({ ...item }));
}

function isItemRecord(value: Record<string, unknown>): boolean {
  return typeof value.type === "string" && typeof value.id === "string";
}
