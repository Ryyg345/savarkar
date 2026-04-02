"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bookmark, Trash2, BookOpen, ArrowLeft, Clock } from "lucide-react";
import Navbar from "@/components/Navbar";
import { getBookmarks, removeBookmark, Bookmark as BookmarkType } from "@/lib/bookmarks";

const BookmarksPage = () => {
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    const bks = getBookmarks();
    // Sort newest first
    bks.sort((a, b) => b.timestamp - a.timestamp);
    setBookmarks(bks);
  }, []);

  const handleRemove = (workId: string) => {
    setRemovingId(workId);
    setTimeout(() => {
      removeBookmark(workId);
      setBookmarks((prev) => prev.filter((b) => b.workId !== workId));
      setRemovingId(null);
    }, 350);
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white/90">
      <Navbar />

      {/* Background decorative glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-accent-gold/3 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-accent-saffron/3 rounded-full blur-[100px]" />
      </div>

      <main className="relative z-10 max-w-5xl mx-auto px-6 pt-40 pb-24">
        {/* Header */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7 }}
          className="mb-20"
        >
          <span className="text-[10px] uppercase tracking-[0.5em] font-black text-accent-gold/40">
            Savarkar Archive
          </span>
          <h1 className="heading-serif text-5xl md:text-6xl font-semibold mt-4 text-white/90">
            My Bookmarks
          </h1>
          <div className="h-[1px] w-24 bg-accent-gold/30 mt-8" />
          <p className="text-white/30 text-sm mt-6 max-w-lg leading-relaxed">
            Resume your reading journey. Your saved pages are preserved here — click any entry to continue reading from exactly where you left off.
          </p>
        </motion.div>

        {/* Empty State */}
        {bookmarks.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-32 flex flex-col items-center gap-6"
          >
            <div className="w-24 h-24 glass rounded-3xl flex items-center justify-center border border-white/5">
              <Bookmark size={40} className="text-white/10" />
            </div>
            <div>
              <p className="heading-serif text-2xl text-white/20">No bookmarks yet</p>
              <p className="text-white/20 text-sm mt-2">
                Open a work and click &ldquo;Bookmark&rdquo; to save your place.
              </p>
            </div>
            <Link
              href="/archive"
              className="mt-4 flex items-center gap-2 px-8 py-3 bg-accent-gold/10 border border-accent-gold/20 rounded-full text-accent-gold text-xs font-bold uppercase tracking-widest hover:bg-accent-gold/20 transition-colors"
            >
              <BookOpen size={16} />
              Browse Archive
            </Link>
          </motion.div>
        )}

        {/* Bookmarks Grid */}
        {bookmarks.length > 0 && (
          <div className="space-y-4">
            <AnimatePresence>
              {bookmarks.map((bk, idx) => (
                <motion.div
                  key={bk.workId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: removingId === bk.workId ? 0 : 1, y: 0, x: removingId === bk.workId ? 40 : 0 }}
                  exit={{ opacity: 0, x: 40 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  className="group relative glass border border-white/5 rounded-2xl p-6 md:p-8 hover:border-accent-gold/20 hover:bg-accent-gold/5 transition-all duration-300"
                >
                  {/* Glow on hover */}
                  <div className="absolute inset-0 rounded-2xl bg-accent-gold/0 group-hover:bg-accent-gold/3 transition-all duration-500 pointer-events-none" />

                  <div className="flex items-start justify-between gap-6 relative">
                    {/* Left: Icon + Text */}
                    <div className="flex items-start gap-5 flex-1 min-w-0">
                      <div className="w-14 h-14 glass rounded-xl flex items-center justify-center shrink-0 border border-accent-gold/20 text-accent-gold mt-1">
                        <Bookmark size={22} fill="currentColor" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] uppercase tracking-[0.3em] font-black text-accent-gold/50">
                          Bookmarked Page
                        </span>
                        <h2 className="heading-serif text-xl md:text-2xl text-white/90 mt-1 truncate">
                          {bk.workTitle}
                        </h2>
                        <p className="text-white/40 text-sm mt-1 truncate">
                          {bk.chapterTitle}
                        </p>
                        <div className="flex items-center gap-2 mt-3 text-white/20 text-xs">
                          <Clock size={12} />
                          <span>Saved {formatDate(bk.timestamp)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        onClick={() => handleRemove(bk.workId)}
                        className="p-3 rounded-xl text-white/20 hover:text-red-400 hover:bg-red-400/10 transition-all duration-200"
                        title="Remove bookmark"
                      >
                        <Trash2 size={18} />
                      </button>
                      <Link
                        href={`/reader/${bk.workId}?page=${bk.pageIdx}`}
                        className="flex items-center gap-2 px-5 py-3 bg-accent-gold/10 border border-accent-gold/20 rounded-xl text-accent-gold text-xs font-bold uppercase tracking-widest hover:bg-accent-gold/20 transition-all duration-200"
                      >
                        <BookOpen size={15} />
                        <span>Continue</span>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Footer note */}
        {bookmarks.length > 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-center text-white/15 text-xs mt-16 tracking-widest uppercase"
          >
            {bookmarks.length} bookmark{bookmarks.length !== 1 ? "s" : ""} saved locally in this browser
          </motion.p>
        )}
      </main>
    </div>
  );
};

export default BookmarksPage;
