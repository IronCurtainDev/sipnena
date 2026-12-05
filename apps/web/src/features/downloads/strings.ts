import type { DataSaverQuality } from "@/lib/prototype-state";

export interface OfflineItem {
  id: string;
  kindKey: "PDF" | "Video";
  kind: string;
  title: string;
  sizeMb: number;
  to: string;
}

export const OFFLINE_CATALOG: OfflineItem[] = [];

export const QUALITY_OPTIONS: Array<{
  id: DataSaverQuality;
  label: string;
  res: string;
  dataNote: string;
}> = [
  {
    id: "low",
    label: "Low (Data Saver)",
    res: "240p",
    dataNote: "~70 MB / hr",
  },
  {
    id: "medium",
    label: "Medium (Balanced)",
    res: "480p",
    dataNote: "~180 MB / hr",
  },
  {
    id: "high",
    label: "High (HD Clear)",
    res: "720p",
    dataNote: "~420 MB / hr",
  },
];

export const DOWNLOADS_COPY = {
  pageTitle: "Downloads & Data Saver",
  heading: "Mobile Data Saver & Video Quality",
  sub: "Optimize video streaming and offline downloads for Dialog, Mobitel, and Hutch mobile data packages.",
  wifiOnly: "Wi-Fi Only Downloads:",
  onLabel: "ON",
  offLabel: "OFF",
  wifiOnToast: "Wi-Fi only downloads enabled",
  wifiOffToast: "Mobile data downloads allowed",
  qualityToastPrefix: "Video quality set to",
  estUsagePrefix: "Est. usage:",
  storageHeading: "Offline Storage",
  usedWord: "used",
  emptyText:
    "No offline files saved. Visit Tutes & Notes to save PDFs for offline revision.",
  readyOffline: "Ready Offline",
  openBtn: "Open",
  removedToastPrefix: "Removed from device:",
} as const;
