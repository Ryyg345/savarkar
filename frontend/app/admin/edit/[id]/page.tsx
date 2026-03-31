"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Save, ChevronLeft, ChevronRight, Eye, Combine, CheckCircle2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";

export default function PageCorrector() {
  const { id } = useParams();
  const [work, setWork] = useState<any>(null);
  const [pages, setPages] = useState<any[]>([]);
  const [currentPageIdx, setCurrentPageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [worksRes, pagesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/admin/works/${id}`),
          fetch(`${API_BASE_URL}/admin/works/${id}/pages`)
        ]);
        
        if (!worksRes.ok || !pagesRes.ok) throw new Error('Failed to load data');
        
        const workData = await worksRes.json();
        const pagesData = await pagesRes.json();
        
        setWork(workData);
        setPages(pagesData);
      } catch (err: any) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleUpdateWorkTitle = async (newTitle: string) => {
    try {
      await fetch(`${API_BASE_URL}/admin/works/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle }),
      });
      setWork((prev: any) => ({ ...prev, title: newTitle }));
      setToastMsg("Book Title Updated!");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (err) {
      console.error(err);
      alert("Failed to update title");
    }
  };

  const handleSave = async (pageId: string, editedText: string, chapterTitle: string) => {
    await fetch(`${API_BASE_URL}/admin/pages/${pageId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ editedText, chapterTitle }),
    });
    // Update local state
    setPages(prev => prev.map(p => p.id === pageId ? { ...p, editedText, chapterTitle, status: 'reviewed' } : p));
    setToastMsg("Content Verified Successfully!");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleMergeNext = async () => {
    if (currentPageIdx >= pages.length - 1) return;
    if (!confirm("Are you sure you want to merge this page with the next one? This will delete the next page.")) return;

    const nextPage = pages[currentPageIdx + 1];
    const currentText = currentPage.editedText || currentPage.rawText;
    const nextText = nextPage.editedText || nextPage.rawText;
    const mergedText = `${currentText}\n\n${nextText}`;

    try {
      // 1. Update current page
      await fetch(`${API_BASE_URL}/admin/pages/${currentPage.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ editedText: mergedText, chapterTitle: currentPage.chapterTitle }),
      });

      // 2. Delete next page
      await fetch(`${API_BASE_URL}/admin/pages/${nextPage.id}`, {
        method: 'DELETE',
      });

      // 3. Update local state
      setPages(prev => {
        const newPages = [...prev];
        newPages[currentPageIdx] = { ...newPages[currentPageIdx], editedText: mergedText, status: 'reviewed' };
        newPages.splice(currentPageIdx + 1, 1);
        return newPages;
      });

      setToastMsg("Pages Merged Successfully!");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (err) {
      console.error(err);
      alert("Failed to merge pages.");
    }
  };

  if (loading) return <div className="text-white p-20 animate-pulse uppercase tracking-widest text-xs">Loading Archive Pages...</div>;
  if (error) return <div className="text-red-400 p-20 glass m-10 rounded-3xl border-red-500/20">Error: {error}. Backend unreachable at {API_BASE_URL}</div>;
  if (pages.length === 0) return <div className="text-white/40 p-20 glass m-10 rounded-3xl">No pages found in this volume yet. OCR might still be running in the background.</div>;
 
  const currentPage = pages[currentPageIdx];

  return (
    <div className="min-h-screen bg-transparent pt-32 px-10">
      <Navbar />
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header with Title Editing */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 glass p-8 rounded-3xl border-white/5">
          <div className="space-y-2 flex-1">
            <span className="text-[10px] uppercase font-black text-accent-gold-light tracking-[0.4em]">Volume Title</span>
            <input 
              type="text" 
              className="bg-transparent border-none text-4xl heading-serif text-white/90 w-full focus:ring-1 focus:ring-accent-gold/20 rounded-lg px-2 -ml-2"
              value={work?.title || ""}
              onChange={(e) => setWork((prev: any) => ({ ...prev, title: e.target.value }))}
              onBlur={(e) => handleUpdateWorkTitle(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-4">
              <button 
                disabled={currentPageIdx === 0}
                onClick={() => setCurrentPageIdx(i => i - 1)}
                className="p-3 glass rounded-full text-white/40 hover:text-white disabled:opacity-20"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="text-center min-w-[100px]">
                <span className="block text-xs font-black text-accent-gold uppercase tracking-widest">Page {currentPage?.pageNumber}</span>
                <span className="block text-[8px] text-white/20 uppercase tracking-[0.2em]">of {pages.length}</span>
              </div>
              <button 
                disabled={currentPageIdx === pages.length - 1}
                onClick={() => setCurrentPageIdx(i => i + 1)}
                className="p-3 glass rounded-full text-white/40 hover:text-white disabled:opacity-20"
              >
                <ChevronRight size={20} />
              </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Left Column: OCR Output */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="heading-serif text-3xl text-white/90">Original Result</h2>
            </div>

            <div className="glass p-10 rounded-3xl h-[600px] overflow-y-auto space-y-6 border-white/5 relative">
              <div className="flex items-center gap-3 text-[10px] uppercase font-black text-white/20 tracking-[0.3em] sticky top-0 bg-[#050505]/80 backdrop-blur-sm py-2">
                <Eye size={12} />
                <span>Extracted OCR Output</span>
              </div>
              <p className="text-white/40 leading-relaxed font-serif text-lg whitespace-pre-wrap">
                {currentPage?.rawText}
              </p>
            </div>
          </div>

          {/* Right Column: Editor */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="heading-serif text-3xl text-accent-gold-light">Editor</h2>
              <div className="flex items-center gap-3">
                <button 
                  disabled={currentPageIdx === pages.length - 1}
                  onClick={handleMergeNext}
                  className="flex items-center gap-2 px-4 py-3 glass text-white/60 rounded-xl font-bold uppercase tracking-widest text-[9px] hover:text-white transition-all disabled:opacity-20"
                  title="Merge with next page"
                >
                  <Combine size={14} />
                  <span>Merge Next</span>
                </button>
                <button 
                  onClick={() => handleSave(currentPage.id, currentPage.editedText || currentPage.rawText, currentPage.chapterTitle || "")}
                  className="flex items-center gap-2 px-6 py-3 bg-accent-gold text-black rounded-xl font-bold uppercase tracking-widest text-[10px] hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)]"
                >
                  <Save size={16} />
                  <span>Verify Content</span>
                </button>
              </div>
            </div>

            <div className="glass p-6 rounded-3xl border-white/5 space-y-4">
              <div className="space-y-2 px-4">
                <label className="text-[9px] uppercase font-black text-white/30 tracking-[0.3em]">Chapter Name (Optional)</label>
                <input 
                  type="text"
                  placeholder="Enter chapter title if this starts a new section..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-6 py-3 text-white text-sm focus:outline-none focus:ring-1 focus:ring-accent-gold/40 placeholder:text-white/10"
                  value={currentPage?.chapterTitle || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPages(prev => prev.map((p, i) => i === currentPageIdx ? { ...p, chapterTitle: val } : p));
                  }}
                />
              </div>

              <textarea 
                className="w-full h-[500px] bg-transparent p-4 text-white/80 leading-relaxed font-serif text-lg focus:outline-none scrollbar-custom"
                value={currentPage?.editedText || currentPage?.rawText || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  setPages(prev => prev.map((p, i) => i === currentPageIdx ? { ...p, editedText: val } : p));
                }}
                placeholder="Start editing the extracted text..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Success Toast */}
      {showToast && (
        <div className="fixed bottom-10 right-10 z-50 animate-in fade-in slide-in-from-bottom-5 duration-300">
          <div className="glass px-8 py-4 rounded-2xl flex items-center gap-4 border-accent-gold/20 shadow-[0_20px_40px_rgba(0,0,0,0.4)]">
            <div className="w-8 h-8 bg-accent-gold/20 rounded-full flex items-center justify-center text-accent-gold">
              <CheckCircle2 size={18} />
            </div>
            <p className="text-white font-bold tracking-widest uppercase text-[10px]">{toastMsg}</p>
          </div>
        </div>
      )}
    </div>
  );
}
