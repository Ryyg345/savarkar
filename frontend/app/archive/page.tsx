"use client";

import { motion } from "framer-motion";
import { Search, Filter, SlidersHorizontal, Grid, List, MapPin } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import { API_BASE_URL } from "@/lib/api";

const ArchivePage = () => {
  const [works, setWorks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    fetch(`${API_BASE_URL}/works`)
      .then((res) => res.json())
      .then((data) => {
        setWorks(data);
        setLoading(false);
      });
  }, []);

  const categories = ["All", ...Array.from(new Set(works.map(w => w.metadata?.category || "History")))];
  
  const filteredWorks = works.filter((work) => {
    const matchesSearch = work.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (work.metadata?.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || (work.metadata?.category || "History") === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col min-h-screen bg-transparent">
      <Navbar />

      <main className="pt-40 pb-32 px-10 flex flex-col items-center">
        <div className="w-full max-w-7xl">
          {/* Header */}
          <div className="flex flex-col items-start mb-20 animate-in fade-in slide-in-from-left-4 duration-1000">
            <h1 className="heading-serif text-6xl md:text-7xl text-white/95 leading-tight">Savarkar <span className="text-accent-gold italic block md:inline">Library</span></h1>
            <p className="text-white/40 mt-6 max-w-lg text-lg">A modern reader's gateway to the political, historical, and literary works of Vinayak Damodar Savarkar.</p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex flex-col gap-6 mb-16">
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex-1 min-w-[300px] relative group">
                <div className="absolute inset-y-0 left-6 flex items-center text-white/20 group-focus-within:text-accent-gold transition-colors">
                  <Search size={20} />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by book title, term, or topic..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-5 px-16 text-lg placeholder:text-white/10 focus:outline-none focus:border-accent-gold/40 focus:ring-1 focus:ring-accent-gold/20 transition-all font-light"
                />
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-white/40 mr-4 flex items-center gap-2">
                <Filter size={16} /> Categories
              </span>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all ${
                    selectedCategory === cat 
                      ? 'bg-accent-gold text-black shadow-[0_0_20px_rgba(212,175,55,0.3)]' 
                      : 'glass text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
            {[
              { label: "Active Volumes", count: works.length.toString() },
              { label: "Reading Time", count: "1,200h+" },
              { label: "Total Chapters", count: "450" },
              { label: "Topics", count: "12" },
            ].map((stat, i) => (
              <div key={i} className="glass p-8 rounded-3xl group cursor-default hover:border-accent-gold/20 transition-all">
                <div className="text-[10px] uppercase font-black text-white/30 tracking-widest mb-1 group-hover:text-accent-saffron">{stat.label}</div>
                <div className="heading-serif text-3xl text-white/90">{stat.count}</div>
              </div>
            ))}
          </div>

          {/* Grid of Results */}
          {loading ? (
            <div className="text-white text-center py-20 heading-serif text-3xl opacity-20 animate-pulse">Scanning the Vaults...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {filteredWorks.length === 0 ? (
                <div className="col-span-full py-20 flex flex-col items-center justify-center text-white/20">
                  <Filter size={48} className="mb-6 opacity-30" />
                  <p className="heading-serif text-2xl">No volumes found</p>
                  <p className="text-sm uppercase tracking-widest mt-2">Try adjusting your search or filters</p>
                </div>
              ) : (
                filteredWorks.map((item, i) => (
                  <Link href={`/reader/${item.id}`} key={item.id}>
                    <motion.div
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      whileHover={{ y: -5 }}
                      className="group relative flex flex-col p-8 glass rounded-[2.5rem] cursor-pointer h-full"
                    >
                      <div className="absolute top-8 right-8 text-accent-gold/20 group-hover:text-accent-gold/60 transition-colors">
                        <MapPin size={24} strokeWidth={1.5} />
                      </div>
                      <span className="text-[10px] uppercase font-black tracking-widest text-accent-saffron mb-4">{item.metadata?.category || "History"}</span>
                    <h3 className="heading-serif text-2xl text-white/90 group-hover:text-accent-gold transition-colors mb-4 pr-12">{item.title}</h3>
                    <p className="text-white/30 text-sm leading-relaxed mb-8 flex-1">{item.metadata?.description || "Historical document preserved for scientific and historical research."}</p>

                    <div className="flex items-center justify-between pt-8 border-t border-white/5">
                      <div className="flex -space-x-3 overflow-hidden">
                        {[1, 2, 3].map((u) => (
                          <div key={u} className="inline-block h-8 w-8 rounded-full ring-2 ring-black bg-neutral-800 border border-white/10" />
                        ))}
                      </div>
                      <span className="text-[10px] uppercase tracking-widest font-bold text-white/10 group-hover:text-white transition-colors duration-500">Read Now →</span>
                    </div>

                    {/* Aesthetic Hover Aura */}
                    <div className="absolute inset-0 bg-accent-gold/5 blur-[40px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none -z-10" />
                  </motion.div>
                </Link>
              ))
            )}
            </div>
          )}

          {/* Pagination Placeholder */}
          <div className="mt-32 flex justify-center items-center gap-10">
             <button className="text-white/20 hover:text-white flex items-center gap-2 group tracking-widest text-xs uppercase font-bold transition-all">
                ← Prev
             </button>
             <div className="flex gap-4">
                {[1, 2, 3, "...", 12].map((p, i) => (
                  <button key={i} className={`text-sm ${p === 1 ? 'text-accent-gold font-bold underline underline-offset-8' : 'text-white/20 hover:text-white'}`}>
                    {p}
                  </button>
                ))}
             </div>
             <button className="text-white/20 hover:text-white flex items-center gap-2 group tracking-widest text-xs uppercase font-bold transition-all">
                Next →
             </button>
          </div>
        </div>
      </main>

      <footer className="py-24 border-t border-white/5 bg-black/40 backdrop-blur-2xl">
         {/* Reusing common footer structure */}
      </footer>
    </div>
  );
};

export default ArchivePage;
