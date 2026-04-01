"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Search, BookOpen } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setHasSearched(true);
    try {
      const res = await fetch(`${API_BASE_URL}/works/search?q=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 px-10">
      <Navbar />

      <div className="max-w-4xl mx-auto space-y-12 pb-20">
        <div className="text-center space-y-4">
          <h1 className="heading-serif text-5xl text-accent-gold-light">Archive Search</h1>
          <p className="text-sm font-bold tracking-widest uppercase text-white/40">Query across all volumes and pages</p>
        </div>

        <form onSubmit={handleSearch} className="relative group">
          <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none text-accent-gold">
            <Search size={24} />
          </div>
          <input 
            type="text"
            className="w-full glass border-white/10 rounded-3xl py-6 pl-16 pr-8 text-xl text-white outline-none focus:ring-2 focus:ring-accent-gold/40 transition-all font-serif bg-white/5 placeholder:text-white/20"
            placeholder="Search term, quote, or subject..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button 
            type="submit" 
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-accent-gold text-black uppercase font-bold tracking-widest text-[10px] px-6 py-3 rounded-xl hover:bg-white transition-colors"
          >
            Search
          </button>
        </form>

        <div className="space-y-6">
          {loading && (
            <div className="text-center p-20 animate-pulse text-white/20 uppercase tracking-widest text-sm font-bold">
              Searching Archives...
            </div>
          )}

          {!loading && hasSearched && results.length === 0 && (
            <div className="text-center glass p-20 rounded-3xl border-white/5 text-white/40 font-serif text-xl border-t-2 border-t-accent-gold">
              No results found for "{query}". Try a broader term.
            </div>
          )}

          {!loading && results.length > 0 && (
            <AnimatePresence>
              <div className="glass p-8 rounded-3xl space-y-4">
                <div className="text-[10px] uppercase font-black tracking-widest text-accent-gold/50 mb-8 border-b border-white/10 pb-4">
                  {results.length} Matches Found
                </div>
                {results.map((r, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    key={i} 
                  >
                    <Link
                      href={`/reader/${r.workId}`}
                      className="block p-6 rounded-2xl border border-white/5 hover:bg-white/5 hover:border-accent-gold/30 transition-all group"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div className="space-y-1">
                          <h3 className="heading-serif text-2xl text-accent-gold-light group-hover:text-accent-gold transition-colors">{r.workTitle}</h3>
                          <div className="text-[10px] uppercase tracking-widest font-black text-white/30 flex items-center gap-2">
                            <BookOpen size={12} />
                            {r.chapterTitle ? `${r.chapterTitle} — ` : ''} Page {r.pageNumber}
                          </div>
                        </div>
                        <div className="bg-white/5 px-3 py-1 rounded text-[10px] uppercase tracking-wider font-bold text-white/40">
                          Excerpt
                        </div>
                      </div>
                      <p className="text-white/60 font-serif leading-relaxed italic border-l-2 border-white/10 pl-4 group-hover:border-accent-gold/40 transition-colors">
                        "{r.snippet}"
                      </p>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );
}
