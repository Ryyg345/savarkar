import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1 w-full bg-transparent overflow-x-hidden">
      <Navbar />
      <Hero />

      {/* Modern Minimal Footer */}
      <footer className="py-12 border-t border-white/5 bg-black/40 backdrop-blur-2xl px-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="heading-serif text-xl text-white/95 tracking-tight">Savarkar Digital Archive</h3>
            <p className="text-white/40 text-sm font-light italic">"Liberty and Duty are the two sides of the same coin."</p>
          </div>
          
          <div className="flex gap-8 text-[10px] uppercase tracking-widest text-white/40 font-bold">
            <Link href="/archive" className="hover:text-accent-gold transition-colors">Archive</Link>
            <Link href="/search" className="hover:text-accent-gold transition-colors">Search</Link>
            <Link href="/admin" className="hover:text-accent-gold transition-colors">Admin</Link>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-8 pt-8 border-t border-white/5 text-center text-[9px] uppercase tracking-widest text-white/20 font-black">
           &copy; 2026 Savarkar Digital Heritage Project
        </div>
      </footer>
    </main>
  );
}
