"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { addBookmark, removeBookmark, getBookmark } from "@/lib/bookmarks";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, Share2, Bookmark, Settings, Search, Menu, BookOpen, ChevronRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import { API_BASE_URL } from "@/lib/api";

const ReaderPage = () => {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [fontSize, setFontSize] = useState(20);
  const [work, setWork] = useState<any>(null);
  const [pages, setPages] = useState<any[]>([]);
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkToast, setBookmarkToast] = useState<string | null>(null);

  useEffect(() => {
    setScrollProgress(0);
    // Re-check bookmark state whenever page changes
    const bk = getBookmark(id as string);
    setIsBookmarked(bk?.pageIdx === currentPageIdx);
  }, [currentPageIdx, id]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [workRes, pagesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/works/${id}`),
          fetch(`${API_BASE_URL}/works/${id}/pages`)
        ]);
        
        const workData = await workRes.json();
        const pagesData = await pagesRes.json();
        
        setWork(workData);
        setPages(pagesData);
        
        let initialPage = 0;
        const pageParam = searchParams?.get("page");
        if (pageParam && !isNaN(parseInt(pageParam))) {
          initialPage = parseInt(pageParam);
        } else {
          // If no specific page requested, check for bookmark
          const bk = getBookmark(id as string);
          if (bk) {
            initialPage = bk.pageIdx;
          }
        }
        
        if (initialPage >= 0 && initialPage < pagesData.length) {
          setCurrentPageIdx(initialPage);
        }

        setLoading(false);
      } catch (err) {
        console.error("Failed to load archive:", err);
      }
    };
    fetchData();
  }, [id, searchParams]);

  if (loading) return <div className="min-h-screen bg-black flex items-center justify-center text-white/20 heading-serif text-3xl animate-pulse">Consulting the Scribes...</div>;

  const currentPage = pages[currentPageIdx];

  return (
    <div className="flex flex-col h-screen overflow-hidden text-white/90">
      {/* Top Bar for Reader */}
      <div className="h-20 glass border-b border-white/5 flex items-center justify-between px-10 shrink-0 z-40 relative">
        <div className="flex items-center gap-6">
          <button 
            onClick={() => router.back()}
            className="p-2 hover:bg-white/5 rounded-full transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <div className="h-8 w-[1px] bg-white/10" />
          <div>
            <Link href="/" className="text-xs uppercase tracking-[0.2em] font-bold text-accent-saffron hover:opacity-80 transition-opacity">Savarkar Archive</Link>
            <h1 className="heading-serif text-xl font-medium truncate max-w-[300px]">{work?.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors">
            <Share2 size={16} />
            <span>Share</span>
          </button>
          <button 
            onClick={() => {
              if (isBookmarked) {
                removeBookmark(id as string);
                setIsBookmarked(false);
                setBookmarkToast("Bookmark removed");
              } else {
                addBookmark({
                  workId: id as string,
                  pageIdx: currentPageIdx,
                  workTitle: work?.title || "Unknown Work",
                  chapterTitle: currentPage?.chapterTitle || `Page ${currentPage?.pageNumber || currentPageIdx}`,
                });
                setIsBookmarked(true);
                setBookmarkToast("Page bookmarked!");
              }
              setTimeout(() => setBookmarkToast(null), 2500);
            }}
            className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest transition-all duration-300 ${
              isBookmarked ? 'text-accent-gold' : 'text-white/40 hover:text-white'
            }`}
          >
            <Bookmark size={16} fill={isBookmarked ? "currentColor" : "none"} className="transition-all duration-300" />
            <span>{isBookmarked ? "Saved" : "Bookmark"}</span>
          </button>
          <div className="h-6 w-[1px] bg-white/10" />
          <button className="p-2 hover:bg-white/5 rounded-full transition-colors text-accent-gold">
            <Settings size={20} />
          </button>
        </div>

        <div 
          className="absolute bottom-0 left-0 h-[2px] bg-accent-gold transition-all duration-150 ease-out" 
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Bookmark Toast */}
      <div
        className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[100] px-6 py-3 rounded-2xl glass border border-accent-gold/30 text-accent-gold text-sm font-semibold tracking-widest uppercase transition-all duration-500 ${
          bookmarkToast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        {bookmarkToast}
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Sidebar Nav */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.aside
              initial={{ x: -400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -400, opacity: 0 }}
              className="w-96 glass border-r border-white/5 overflow-y-auto p-12 hidden lg:block"
            >
              <div className="flex items-center justify-between mb-12">
                <span className="text-[10px] uppercase tracking-[0.3em] font-black text-white/30">Volume Contents</span>
                <button onClick={() => setSidebarOpen(false)} className="text-white/20 hover:text-white transition-colors">
                  <Menu size={16} />
                </button>
              </div>

              <div className="space-y-6">
                {pages.map((p, i) => (
                  <div 
                    key={p.id} 
                    onClick={() => setCurrentPageIdx(i)}
                    className={`group cursor-pointer p-4 rounded-xl transition-all ${i === currentPageIdx ? 'bg-accent-gold/10 border-l-2 border-accent-gold' : 'hover:bg-white/5'}`}
                  >
                    <span className={`text-[10px] uppercase font-bold tracking-widest ${i === currentPageIdx ? 'text-accent-gold' : 'text-white/20'}`}>
                      {p.chapterTitle || `Page ${p.pageNumber}`}
                    </span>
                    <h3 className={`heading-serif text-sm mt-1 truncate ${i === currentPageIdx ? 'text-white' : 'text-white/40 group-hover:text-white'}`}>
                      {p.editedText?.substring(0, 40) || p.rawText?.substring(0, 40)}...
                    </h3>
                  </div>
                ))}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Reader Content Area */}
        <main 
          className="flex-1 overflow-y-auto px-10 py-32 flex flex-col items-center CustomScrollbar bg-neutral-950/40"
          onScroll={(e) => {
            const target = e.currentTarget;
            const scrollTotal = target.scrollHeight - target.clientHeight;
            if (scrollTotal > 0) {
              setScrollProgress((target.scrollTop / scrollTotal) * 100);
            } else {
              setScrollProgress(0);
            }
          }}
        >
          {!sidebarOpen && (
             <button
              onClick={() => setSidebarOpen(true)}
              className="fixed left-10 top-24 p-4 glass rounded-full hover:bg-accent-gold/10 transition-colors z-50 text-accent-gold shadow-2xl"
            >
              <BookOpen size={24} />
            </button>
          )}

          <div className="max-w-3xl w-full">
            <motion.div
              key={currentPage?.id}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="mb-20 text-center"
            >
              <span className="text-[10px] uppercase tracking-[0.6em] font-black text-accent-gold/30">Historical Record</span>
              <h2 className="heading-serif text-4xl mt-6 text-white/90">
                {currentPage?.chapterTitle || `Segment ${currentPage?.pageNumber}`}
              </h2>
              <div className="h-[1px] w-32 bg-accent-gold/20 mx-auto mt-12" />
            </motion.div>

            <article
              className="heading-serif prose prose-invert prose-2xl leading-[2] text-white/80 selection:bg-accent-gold/30 selection:text-white whitespace-pre-line text-justify tracking-wide"
              style={{ fontSize: `${fontSize}px` }}
            >
              {currentPage?.editedText || currentPage?.rawText || "This segment is currently being verified by archive scholars."}
            </article>

            <div className="mt-40 pt-12 border-t border-white/5 flex items-center justify-between text-white/20">
              <button 
                disabled={currentPageIdx === 0}
                onClick={() => {
                  setCurrentPageIdx(i => i - 1);
                  document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2 hover:text-accent-gold disabled:opacity-5 transition-colors uppercase text-[10px] font-black tracking-widest"
              >
                ← Prev Page
              </button>
              
              <span className="text-[10px] font-black uppercase tracking-widest text-accent-gold">Historical Verified</span>

              <button 
                disabled={currentPageIdx === pages.length - 1}
                onClick={() => {
                  setCurrentPageIdx(i => i + 1);
                  document.querySelector('main')?.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2 hover:text-accent-gold disabled:opacity-5 transition-colors uppercase text-[10px] font-black tracking-widest"
              >
                Next Page →
              </button>
            </div>
          </div>
        </main>

        {/* Floating Controls */}
        <div className="fixed top-1/2 -translate-y-1/2 right-12 flex flex-col gap-6 z-50">
           <button
            onClick={() => setFontSize(f => Math.min(f + 2, 40))}
            className="w-14 h-14 glass rounded-full flex items-center justify-center hover:bg-accent-gold/10 transition-all text-white/20 hover:text-accent-gold shadow-2xl border border-white/5"
            title="Increase Font"
          >
            A+
          </button>
          <button
             onClick={() => setFontSize(f => Math.max(f - 2, 12))}
             className="w-14 h-14 glass rounded-full flex items-center justify-center hover:bg-accent-gold/10 transition-all text-white/20 hover:text-accent-gold shadow-2xl border border-white/5"
             title="Decrease Font"
          >
            A-
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReaderPage;
