import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";

export default function Home() {
  return (
    <main className="flex-1 w-full bg-transparent overflow-x-hidden">
      <Navbar />
      <Hero />

      {/* Discovery Section */}
      <section className="relative px-10 py-24 flex flex-col items-center">
        <div className="w-full max-w-7xl">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-16 gap-6">
            <div className="space-y-4">
              <div className="inline-block px-3 py-1 bg-accent-gold/10 border border-accent-gold/20 rounded-full text-accent-gold-light text-[10px] uppercase tracking-[0.2em] font-bold">
                Exhibitions
              </div>
              <h2 className="heading-serif text-5xl md:text-6xl text-white/95">Curated Collections</h2>
              <p className="text-white/40 max-w-lg text-lg">Explore the legacy through thematic journeys and historical cross-references.</p>
            </div>
            <button className="text-accent-gold hover:text-white flex items-center gap-2 group tracking-[0.2em] text-xs uppercase font-bold transition-all border-b border-accent-gold/20 pb-2">
              Explore All <span className="translate-x-0 group-hover:translate-x-2 transition-transform">→</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              { id: 1, title: "The 1857 Rebellion", cat: "History", img: "https://images.unsplash.com/photo-1544640808-32ca72ac7f67?q=80&w=800" },
              { id: 2, title: "Essentials of Hindutva", cat: "Philosophy", img: "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=800" },
              { id: 3, title: "My Transportation for Life", cat: "Autobiography", img: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=800" },
            ].map((item) => (
              <div key={item.id} className="group relative aspect-[4/5] glass rounded-3xl overflow-hidden cursor-pointer hover:border-accent-gold/40 transition-all duration-700">
                <div className="absolute inset-0 bg-neutral-900 bg-cover bg-center opacity-40 group-hover:opacity-60 group-hover:scale-110 transition-all duration-1000" style={{ backgroundImage: `url(${item.img})` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                <div className="absolute bottom-10 left-10 right-10 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <span className="text-accent-saffron text-[10px] uppercase tracking-[0.2em] font-black">{item.cat}</span>
                  <h3 className="heading-serif text-3xl text-white mt-2 group-hover:text-accent-gold transition-colors">{item.title}</h3>
                  <p className="text-white/40 text-sm mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500">An in-depth preservation of the first original manuscript.</p>
                  <div className="h-[1px] w-0 group-hover:w-full bg-accent-gold/50 mt-6 transition-all duration-700" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-24 border-t border-white/5 bg-black/40 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto px-10 grid grid-cols-1 md:grid-cols-4 gap-16 text-sm text-white/30">
          <div className="col-span-2 space-y-6">
            <span className="heading-serif text-3xl text-white/95 tracking-tight">Savarkar Digital Archive</span>
            <p className="max-w-sm leading-8 text-lg font-light italic">"Liberty and Duty are the two sides of the same coin."</p>
            <div className="flex gap-4 pt-4">
               {/* Social Icons Placeholder */}
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <span className="text-white/80 font-bold uppercase tracking-[0.2em] text-[10px]">Resources</span>
            <div className="flex flex-col gap-3">
              <a href="#" className="hover:text-accent-gold transition-colors">Research Center</a>
              <a href="#" className="hover:text-accent-gold transition-colors">Library Catalog</a>
              <a href="#" className="hover:text-accent-gold transition-colors">Annotation Guide</a>
              <a href="#" className="hover:text-accent-gold transition-colors">API Reference</a>
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <span className="text-white/80 font-bold uppercase tracking-[0.2em] text-[10px]">Project</span>
            <div className="flex flex-col gap-3">
              <a href="#" className="hover:text-accent-gold transition-colors">About Us</a>
              <a href="#" className="hover:text-accent-gold transition-colors">Our Vision</a>
              <a href="#" className="hover:text-accent-gold transition-colors">Philanthropy</a>
              <a href="#" className="hover:text-accent-gold transition-colors">Contact</a>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-10 mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between gap-6 items-center text-[10px] uppercase tracking-widest text-white/20">
          <span>&copy; 2026 Savarkar Digital Heritage Project</span>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Terms</a>
            <a href="#" className="hover:text-white">License</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
