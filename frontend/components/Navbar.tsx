"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Library, Bookmark, Menu } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex justify-center p-6 px-10">
      <div className="w-full max-w-7xl flex items-center justify-between glass px-8 py-3 rounded-2xl">
        <Link href="/" className="flex items-center gap-4 hover:opacity-80 transition-opacity cursor-pointer">
          <motion.div
            initial={{ rotate: -20, opacity: 0 }}
            animate={{ rotate: 0, opacity: 1 }}
            className="w-10 h-10 bg-accent-saffron rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(255,153,51,0.4)]"
          >
            <span className="text-white font-bold text-xl heading-serif">S</span>
          </motion.div>
          <span className="heading-serif text-2xl font-semibold tracking-tight text-white/90">Savarkar Archive</span>
        </Link>

        <div className="hidden md:flex items-center gap-10">
          {[
            { name: "Archive", icon: Library },
            { name: "Search", icon: Search },
            { name: "Bookmarks", icon: Bookmark },
          ].map((item, idx) => (
            <Link
              key={item.name}
              href={`/${item.name.toLowerCase()}`}
              className="group flex items-center gap-2 text-sm font-medium text-white/60 hover:text-accent-gold transition-colors duration-300"
            >
              <item.icon size={18} className="group-hover:scale-110 transition-transform" />
              <span>{item.name}</span>
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button className="md:hidden text-white/80">
            <Menu size={24} />
          </button>
          <div className="hidden md:block h-6 w-[1px] bg-white/10 mx-2" />
          <Link href="/admin" className="text-xs font-semibold uppercase tracking-widest text-accent-gold-light hover:text-white transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
