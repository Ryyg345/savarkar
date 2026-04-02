export interface Bookmark {
  workId: string;
  pageIdx: number;
  workTitle: string;
  chapterTitle: string;
  timestamp: number;
}

const STORAGE_KEY = "hindutva_bookmarks";

export const getBookmarks = (): Bookmark[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to parse bookmarks", e);
    return [];
  }
};

export const saveBookmarks = (bookmarks: Bookmark[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
};

export const addBookmark = (bookmark: Omit<Bookmark, "timestamp">) => {
  const bookmarks = getBookmarks();
  // Remove existing bookmark for the same work if it exists so we just keep the newest one for that work
  const filtered = bookmarks.filter((b) => b.workId !== bookmark.workId);
  filtered.push({ ...bookmark, timestamp: Date.now() });
  saveBookmarks(filtered);
};

export const removeBookmark = (workId: string) => {
  const bookmarks = getBookmarks();
  const filtered = bookmarks.filter((b) => b.workId !== workId);
  saveBookmarks(filtered);
};

export const getBookmark = (workId: string): Bookmark | undefined => {
  const bookmarks = getBookmarks();
  return bookmarks.find((b) => b.workId === workId);
};
