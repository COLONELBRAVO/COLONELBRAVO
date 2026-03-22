export type BookFormat = "epub" | "pdf" | "mobi" | "azw" | "txt" | "cbz" | "cbr";

export interface BookMeta {
  id: string;
  title: string;
  author: string;
  cover?: string; // base64 or blob URL
  format: BookFormat;
  filePath: string;
  fileSize: number;
  addedAt: number;
  lastOpenedAt?: number;
  progress: number; // 0-100
  currentLocation?: string; // format-specific location
  totalPages?: number;
  currentPage?: number;
}

export interface ReadingSettings {
  fontSize: number; // 12-32
  fontFamily: string;
  lineHeight: number; // 1.2-2.5
  theme: "light" | "dark" | "sepia" | "night";
  marginSize: "small" | "medium" | "large";
  pageTransition: "slide" | "curl" | "fade" | "none";
  brightness: number; // 0-100
  textAlign: "left" | "justify";
}

export interface AppState {
  view: "library" | "reader";
  currentBookId: string | null;
  sidebarOpen: boolean;
  settingsOpen: boolean;
  tocOpen: boolean;
}

export interface TocItem {
  id: string;
  label: string;
  href: string;
  level: number;
  children?: TocItem[];
}
