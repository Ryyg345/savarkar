"use client";

import { motion } from "framer-motion";
import { MoveRight, Scroll, Sparkles } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

const Hero = () => {
  return (
    <section className="relative pt-40 pb-32 px-10 overflow-hidden min-h-screen flex flex-col justify-center items-center">
      {/* Background Decorative */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent-gold/10 blur-[180px] rounded-full -z-10" />
      <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] bg-accent-saffron/10 blur-[150px] rounded-full -z-10 animate-pulse" />

      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-4xl text-center space-y-8"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-accent-gold-light/90 text-[10px] tracking-[0.2em] uppercase font-bold tracking-widest pointer-events-none">
          <Sparkles size={14} className="animate-spin duration-[6s] text-accent-saffron" />
          The Immersive Digital Archive
        </div>

        <h1 className="heading-serif text-5xl md:text-8xl text-white/95 leading-none">
              The Savarkar <span className="text-accent-gold italic block md:inline">Library</span>
            </h1>
            <p className="text-white/40 mt-8 max-w-lg mx-auto text-lg md:text-xl font-light leading-relaxed">
              Explore the complete literary works, political philosophy, and historical narratives of Vinayak Damodar Savarkar—restored for the modern reader.
            </p>

        <div className="flex items-center justify-center gap-6 pt-6">
          <Link href="/archive">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="group relative px-10 py-5 bg-gradient-to-r from-accent-saffron to-orange-600 text-white rounded-xl font-bold flex items-center gap-3 shadow-[0_0_30px_rgba(255,153,51,0.3)] overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-in-out" />
              <Scroll size={20} />
              <span>Enter the Vault</span>
              <MoveRight size={18} className="translate-x-1 group-hover:translate-x-3 transition-transform" />
            </motion.button>
          </Link>

          <Link href="/archive">
            <button className="px-10 py-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white/80 font-medium transition-all">
              Explore Collection
            </button>
          </Link>
        </div>
      </motion.div>

      {/* Floating Artifacts Placeholder */}
      <motion.div
        animate={{
          y: [0, -20, 0],
          rotate: [0, 2, 0],
        }}
        transition={{
          repeat: Infinity,
          duration: 6,
          ease: "easeInOut",
        }}
        className="mt-20 md:mt-32 relative bg-white/5 p-4 rounded-[2rem] border border-white/10 shadow-2xl glass overflow-hidden"
      >
        <div className="w-[300px] h-[400px] md:w-[600px] md:h-[350px] relative rounded-2xl overflow-hidden grayscale-[0.2] hover:grayscale-0 transition-all duration-700 shadow-2xl">
          <Image
            src="https://images.unsplash.com/photo-1516979187457-637abb4f9353?q=80&w=2000"
            alt="Historical Manuscripts"
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent z-10" />
          <div className="absolute bottom-8 left-8 z-20">
             <span className="text-accent-gold-light text-[10px] uppercase tracking-widest font-black">Digital Sanctuary</span>
             <h4 className="heading-serif text-2xl text-white mt-1">Experimental Reader</h4>
          </div>
        </div>
        <div className="absolute -bottom-6 -right-6 w-32 h-32 glass rounded-2xl flex items-center justify-center animate-bounce -z-10">
          <Sparkles size={40} className="text-accent-gold/20" />
        </div>
      </motion.div>
    </section>
  );
};

export default Hero;
