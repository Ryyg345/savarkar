"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { motion } from "framer-motion";
import { Upload, FileText, CheckCircle, Clock, AlertCircle, PlayCircle, Settings2, Trash2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

export default function AdminDashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'completed' | 'error'>('idle');
  const [works, setWorks] = useState<any[]>([]);

  const fetchQueue = async () => {
    const res = await fetch(`${API_BASE_URL}/admin/works`);
    const data = await res.json();
    setWorks(data);
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setStatus('uploading');
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch(`${API_BASE_URL}/admin/upload`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        setStatus('completed');
        setFile(null);
        fetchQueue();
      }
    } catch (err) {
      setStatus('error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this volume and all its pages?')) return;
    
    try {
      const res = await fetch(`${API_BASE_URL}/admin/works/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchQueue();
      }
    } catch (err) {
      console.error('Failed to delete work:', err);
    }
  };

  return (
    <div className="min-h-screen bg-transparent pt-32 px-10 pb-40">
      <Navbar />
      <div className="max-w-6xl mx-auto space-y-24">
        
        {/* Ingestion Station */}
        <section className="space-y-12">
          <div className="text-center">
            <h1 className="heading-serif text-6xl text-white/95 leading-tight mb-4">Library <span className="text-accent-gold italic">Management</span></h1>
            <p className="text-white/20 uppercase tracking-[0.4em] text-[10px] font-black">Import Books & Refine Text</p>
          </div>
          
          <div className="glass p-16 rounded-[3rem] border-white/5 bg-white/2 overflow-hidden relative group">
             {/* Background Aura */}
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-accent-gold/5 blur-[100px] rounded-full group-hover:bg-accent-gold/10 transition-all duration-1000" />
            
            <div className="relative flex flex-col items-center justify-center">
              <input 
                type="file" 
                accept=".pdf" 
                className="hidden" 
                id="pdf-upload" 
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <label htmlFor="pdf-upload" className="flex flex-col items-center gap-8 cursor-pointer">
                <div className="p-10 bg-accent-gold/5 border border-accent-gold/20 rounded-[2.5rem] text-accent-gold shadow-[0_0_50px_rgba(212,175,55,0.05)] group-hover:scale-110 transition-transform duration-700">
                  <Upload size={56} strokeWidth={1.5} />
                </div>
                <div className="text-center space-y-2">
                  <span className="text-3xl text-white font-medium block">Add New Book</span>
                  <p className="text-white/20 text-xs uppercase tracking-[0.2em] font-bold">Standard PDF Format (up to 500MB)</p>
                </div>
                {file && (
                  <div className="flex items-center gap-4 glass-light px-8 py-4 rounded-2xl border-accent-gold/20 animate-in fade-in slide-in-from-bottom-4">
                    <FileText size={20} className="text-accent-gold" />
                    <span className="text-white font-serif text-lg">{file.name}</span>
                  </div>
                )}
              </label>

              <div className="mt-12 w-full max-w-sm">
                <button 
                  onClick={handleUpload}
                  disabled={!file || status === 'uploading'}
                  className="w-full py-6 bg-accent-gold text-black rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] hover:bg-white hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] disabled:opacity-20 transition-all duration-500 flex items-center justify-center gap-3"
                >
                  {status === 'uploading' ? (
                    <span className="flex items-center gap-3 animate-pulse">
                      <Clock size={16} className="animate-spin" />
                      Processing Book...
                    </span>
                  ) : 'Import & Extract'}
                </button>
              </div>

              {status === 'completed' && (
                <div className="mt-10 flex items-center gap-6 text-emerald-400 bg-emerald-400/5 p-8 rounded-3xl border border-emerald-400/10 animate-in zoom-in-95 duration-700">
                  <div className="p-4 bg-emerald-400/10 rounded-2xl">
                    <CheckCircle size={32} />
                  </div>
                  <div>
                    <span className="font-black tracking-[0.2em] uppercase text-[10px] block mb-1">Import Successful</span>
                    <p className="text-white/60 font-serif">The volume is now ready for review and publishing.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Review Queue */}
        <section className="space-y-12">
           <div className="flex items-end justify-between px-4">
             <div className="space-y-2">
               <h2 className="heading-serif text-4xl text-white/90">Review Queue</h2>
               <p className="text-white/20 text-[10px] uppercase font-black tracking-widest">Active Verification Pipelines</p>
             </div>
             <div className="flex gap-4">
                <div className="glass px-6 py-4 rounded-2xl">
                  <span className="text-white/40 text-[9px] uppercase font-bold block mb-1">Total Volumes</span>
                  <span className="text-white text-xl font-bold">{works.length}</span>
                </div>
                <div className="glass px-6 py-4 rounded-2xl border-accent-gold/20">
                   <span className="text-accent-gold/40 text-[9px] uppercase font-bold block mb-1">Pending Pages</span>
                   <span className="text-accent-gold text-xl font-bold">
                     {works.reduce((acc, w) => acc + (w.pageCount - w.verifiedCount), 0)}
                   </span>
                </div>
             </div>
           </div>

           <div className="grid grid-cols-1 gap-6">
             {works.map((work) => {
               const progress = work.pageCount > 0 ? (work.verifiedCount / work.pageCount) * 100 : 0;
               return (
                 <div key={work.id} className="glass p-10 rounded-[2.5rem] flex flex-col md:flex-row items-center gap-12 group hover:border-white/10 transition-all duration-700 relative overflow-hidden">
                    {/* Status Badge */}
                    <div className="shrink-0 flex flex-col items-center justify-center p-8 bg-white/2 rounded-3xl group-hover:bg-white/5 transition-colors duration-700 border border-white/5 relative">
                       {progress === 100 ? (
                         <CheckCircle size={40} className="text-emerald-400 shadow-emerald-400/20 shadow-glow" />
                       ) : (
                         <Settings2 size={40} className="text-accent-gold/40 group-hover:rotate-90 transition-transform duration-1000" />
                       )}
                       <span className="text-[10px] uppercase font-black mt-4 tracking-widest text-white/20">{progress === 100 ? 'Verified' : 'Reviewing'}</span>
                    </div>

                    <div className="flex-1 space-y-6 w-full">
                       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                         <div>
                           <h3 className="heading-serif text-2xl text-white/95">{work.title}</h3>
                           <p className="text-white/20 font-serif italic mt-1">Uploaded {new Date(work.createdAt).toLocaleDateString()}</p>
                         </div>
                         <div className="text-right sr-only md:not-sr-only">
                           <span className="text-[10px] uppercase font-black text-white/20 tracking-[0.2em]">{work.verifiedCount} / {work.pageCount} Pages Studio Verified</span>
                         </div>
                       </div>

                       {/* Progress Bar Container */}
                       <div className="relative">
                          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{ duration: 1.5, ease: "circOut" }}
                              className="h-full bg-gradient-to-r from-accent-saffron to-accent-gold"
                            />
                          </div>
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black px-4 py-1 rounded-full border border-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                             <span className="text-[9px] uppercase font-black tracking-widest text-accent-gold">{Math.round(progress)}% Complete</span>
                          </div>
                       </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-4">
                      <Link href={`/admin/edit/${work.id}`}>
                        <button className="flex items-center gap-4 px-10 py-5 bg-white/5 border border-white/5 text-white/40 rounded-2xl hover:bg-white hover:text-black transition-all duration-300 font-bold uppercase tracking-widest text-[10px] group-hover:shadow-[0_0_50px_rgba(255,255,255,0.05)]">
                          <PlayCircle size={20} />
                          <span>Open Studio</span>
                        </button>
                      </Link>

                      <button 
                        onClick={() => handleDelete(work.id)}
                        className="p-5 bg-red-500/5 border border-red-500/10 text-red-500/40 rounded-2xl hover:bg-red-500 hover:text-white transition-all duration-300"
                        title="Delete Volume"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                 </div>
               );
             })}

             {works.length === 0 && (
               <div className="py-24 glass rounded-[3rem] flex flex-col items-center justify-center border-dashed border-2 border-white/5">
                 <AlertCircle size={48} className="text-white/5 mb-6" />
                 <p className="text-white/20 uppercase font-black tracking-widest text-xs">Repository Empty</p>
               </div>
             )}
           </div>
        </section>
      </div>
    </div>
  );
}
