import { brand } from "@/lib/brand";
export type SearchCategory =
  "All" | "Lessons" | "Past Papers" | "Tutes" | "Teachers";

export interface SearchResultItem {
  id: string;
  category: Exclude<SearchCategory, "All">;
  title: string;
  subtitle: string;
  keywords: string;
  to: string;
}

export const SEARCH_CATEGORY_LABELS: Record<SearchCategory, string> = {
  All: "All",
  Lessons: "Lessons",
  "Past Papers": "Past Papers",
  Tutes: "Tutes",
  Teachers: "Teachers",
};

export interface SearchCopy {
  pageTitle: string;
  placeholder: string;
  recentSearches: string;
  clearBtn: string;
  popularTopics: string;
  showingPrefix: string;
  resultsSuffix: string;
  forQueryPrefix: string;
}

export const SEARCH_COPY: SearchCopy = {
  pageTitle: `Search ${brand.name}`,
  placeholder:
    "Search in English, සිංහල, தமிழ், or Singlish (e.g. alokaya, ganithaya, newton)...",
  recentSearches: "Recent Searches",
  clearBtn: "Clear",
  popularTopics: "Popular Topics",
  showingPrefix: "Showing",
  resultsSuffix: "results",
  forQueryPrefix: "for",
};

export const SEARCH_CATALOG: SearchResultItem[] = [];
