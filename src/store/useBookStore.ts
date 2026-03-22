import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { BookMeta, AppState } from "../types/book";

interface BookStore {
  books: BookMeta[];
  app: AppState;
  addBook: (book: BookMeta) => void;
  removeBook: (id: string) => void;
  updateBook: (id: string, updates: Partial<BookMeta>) => void;
  openBook: (id: string) => void;
  closeBook: () => void;
  getBook: (id: string) => BookMeta | undefined;
  toggleSidebar: () => void;
  toggleSettings: () => void;
  toggleToc: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setTocOpen: (open: boolean) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortBy: "title" | "author" | "recent" | "added";
  setSortBy: (s: "title" | "author" | "recent" | "added") => void;
}

export const useBookStore = create<BookStore>()(
  persist(
    (set, get) => ({
      books: [],
      app: {
        view: "library",
        currentBookId: null,
        sidebarOpen: false,
        settingsOpen: false,
        tocOpen: false,
      },
      searchQuery: "",
      sortBy: "recent",

      addBook: (book) =>
        set((s) => ({
          books: s.books.some((b) => b.filePath === book.filePath)
            ? s.books
            : [...s.books, book],
        })),

      removeBook: (id) =>
        set((s) => ({ books: s.books.filter((b) => b.id !== id) })),

      updateBook: (id, updates) =>
        set((s) => ({
          books: s.books.map((b) => (b.id === id ? { ...b, ...updates } : b)),
        })),

      openBook: (id) =>
        set((s) => {
          const book = s.books.find((b) => b.id === id);
          if (!book) return s;
          return {
            books: s.books.map((b) =>
              b.id === id ? { ...b, lastOpenedAt: Date.now() } : b
            ),
            app: {
              ...s.app,
              view: "reader",
              currentBookId: id,
              sidebarOpen: false,
              settingsOpen: false,
              tocOpen: false,
            },
          };
        }),

      closeBook: () =>
        set((s) => ({
          app: {
            ...s.app,
            view: "library",
            currentBookId: null,
            sidebarOpen: false,
            settingsOpen: false,
            tocOpen: false,
          },
        })),

      getBook: (id) => get().books.find((b) => b.id === id),

      toggleSidebar: () =>
        set((s) => ({
          app: { ...s.app, sidebarOpen: !s.app.sidebarOpen },
        })),

      toggleSettings: () =>
        set((s) => ({
          app: {
            ...s.app,
            settingsOpen: !s.app.settingsOpen,
            tocOpen: false,
          },
        })),

      toggleToc: () =>
        set((s) => ({
          app: {
            ...s.app,
            tocOpen: !s.app.tocOpen,
            settingsOpen: false,
          },
        })),

      setSidebarOpen: (open) =>
        set((s) => ({ app: { ...s.app, sidebarOpen: open } })),

      setSettingsOpen: (open) =>
        set((s) => ({ app: { ...s.app, settingsOpen: open } })),

      setTocOpen: (open) =>
        set((s) => ({ app: { ...s.app, tocOpen: open } })),

      setSearchQuery: (q) => set({ searchQuery: q }),
      setSortBy: (s) => set({ sortBy: s }),
    }),
    {
      name: "pageturn-books",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        books: state.books,
        sortBy: state.sortBy,
      }),
    }
  )
);
