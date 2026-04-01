"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import { Save, ChevronLeft, ChevronRight, Eye, Combine, CheckCircle2, Trash2, SplitSquareHorizontal, Maximize, Minimize, MoreVertical, ChevronDown } from "lucide-react";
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
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [worksRes, pagesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/admin/works/${id}`),
          fetch(`${API_BASE_URL}/admin/works/${id}/pages`)
        ]);
        
        if (!worksRes.ok) {
          if (worksRes.status === 404) throw new Error(`Volume ${id} not found in repository.`);
          throw new Error(`Backend Error (${worksRes.status}) while loading volume.`);
        }
        
        if (!pagesRes.ok) {
          if (pagesRes.status === 404) throw new Error(`Pages for volume ${id} not found.`);
          throw new Error(`Backend Error (${pagesRes.status}) while loading pages.`);
        }
        
        const workData = await worksRes.json();
        const pagesData = await pagesRes.json();
        
        setWork(workData);
        setPages(pagesData);
      } catch (err: any) {
        console.error("fetchData Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchData();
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

  const handleSave = async (pageId: string, editedText: string, chapterTitle: string, pageNumber: number) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/pages/${pageId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ editedText, chapterTitle, pageNumber }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to save");
      }

      setPages(prev => {
        const newPages = prev.map(p => p.id === pageId ? { ...p, editedText, chapterTitle, pageNumber, status: 'reviewed' } : p);
        newPages.sort((a, b) => a.pageNumber - b.pageNumber);
        
        const newIdx = newPages.findIndex(p => p.id === pageId);
        setCurrentPageIdx(newIdx);
        
        return newPages;
      });

      setToastMsg("Content Verified Successfully!");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to verify content.");
    }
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

  const handleDeletePage = async () => {
    if (!confirm("Are you sure you want to delete this page permanently?")) return;

    try {
      await fetch(`${API_BASE_URL}/admin/pages/${currentPage.id}`, {
        method: 'DELETE',
      });

      setPages(prev => {
        const newPages = [...prev];
        newPages.splice(currentPageIdx, 1);
        return newPages;
      });

      if (currentPageIdx >= pages.length - 1 && currentPageIdx > 0) {
        setCurrentPageIdx(currentPageIdx - 1);
      }

      setToastMsg("Page Deleted Successfully!");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (err) {
      console.error(err);
      alert("Failed to delete page.");
    }
  };

  const handleSplitPage = async () => {
    if (!textareaRef.current) return;
    const cursorPosition = textareaRef.current.selectionStart;
    const text = currentPage.editedText || currentPage.rawText || "";
    
    if (cursorPosition === 0 || cursorPosition === text.length) {
      alert("Please place your cursor somewhere inside the text to split the page.");
      return;
    }

    if (!confirm("Are you sure you want to split this page into two pages at the cursor position?")) return;

    const text1 = text.substring(0, cursorPosition).trim();
    const text2 = text.substring(cursorPosition).trim();

    try {
      const res = await fetch(`${API_BASE_URL}/admin/pages/${currentPage.id}/split`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text1, text2 }),
      });

      if (!res.ok) throw new Error("Split failed");
      const newPage = await res.json();

      setPages(prev => {
        const newPages = [...prev];
        newPages[currentPageIdx] = { ...newPages[currentPageIdx], editedText: text1, status: 'reviewed' };
        
        for (let i = currentPageIdx + 1; i < newPages.length; i++) {
          newPages[i] = { ...newPages[i], pageNumber: newPages[i].pageNumber + 1 };
        }
        
        newPages.splice(currentPageIdx + 1, 0, newPage);
        return newPages;
      });

      setToastMsg("Page Split Successfully!");
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
      
      setCurrentPageIdx(idx => idx + 1);

    } catch (err) {
      console.error(err);
      alert("Failed to split page.");
    }
  };

  if (loading) return <div className="text-white p-20 animate-pulse uppercase tracking-widest text-xs">Loading Archive Pages...</div>;
  if (error) return <div className="text-red-400 p-20 glass m-10 rounded-3xl border-red-500/20">Error: {error}. Backend unreachable at {API_BASE_URL}</div>;
  if (pages.length === 0) return <div className="text-white/40 p-20 glass m-10 rounded-3xl">No pages found in this volume yet. OCR might still be running in the background.</div>;
 
  const currentPage = pages[currentPageIdx];

  return (
    <div className="min-h-screen bg-transparent pt-32 px-10">
      {!isFullScreen && <Navbar />}
      <div className={`mx-auto space-y-10 ${isFullScreen ? 'max-w-full' : 'max-w-7xl'}`}>
        {/* Header with Title Editing */}
        {!isFullScreen && (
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
              <div className="text-center min-w-[100px] flex flex-col items-center">
                <span className="block text-[10px] uppercase font-black text-accent-gold-light tracking-[0.4em] mb-1">Page</span>
                <input 
                  type="number"
                  className="bg-transparent border border-white/10 text-center text-accent-gold font-bold w-16 py-1 rounded-md focus:outline-none focus:ring-1 focus:ring-accent-gold/50"
                  value={currentPage?.pageNumber || ""}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    if (!isNaN(val)) {
                      setPages(prev => prev.map((p, i) => i === currentPageIdx ? { ...p, pageNumber: val } : p));
                    }
                  }}
                />
                <span className="block text-[8px] text-white/20 uppercase tracking-[0.2em] mt-1">of {pages.length}</span>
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
        )}

        <div className={`grid grid-cols-1 ${isFullScreen ? '' : 'lg:grid-cols-2'} gap-10`}>
          {/* Left Column: OCR Output */}
          {!isFullScreen && (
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
          )}

          {/* Right Column: Editor */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="heading-serif text-3xl text-accent-gold-light">Editor</h2>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsFullScreen(!isFullScreen)}
                  className="flex items-center gap-2 px-4 py-3 glass text-white/60 rounded-xl font-bold uppercase tracking-widest text-[9px] hover:text-white transition-all"
                  title={isFullScreen ? "Exit Full Screen" : "Full Screen Editor"}
                >
                  {isFullScreen ? <Minimize size={14} /> : <Maximize size={14} />}
                  <span>{isFullScreen ? "Go Back" : "Full Screen"}</span>
                </button>

                {!isFullScreen && (
                  <div className="relative">
                    <button 
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="flex items-center gap-2 px-4 py-3 glass text-white/60 rounded-xl font-bold uppercase tracking-widest text-[9px] hover:text-white transition-all"
                    >
                      <MoreVertical size={14} />
                      <span>Actions</span>
                      <ChevronDown size={14} />
                    </button>
                    
                    {isDropdownOpen && (
                      <>
                        <div 
                          className="fixed inset-0 z-40" 
                          onClick={() => setIsDropdownOpen(false)} 
                        />
                        <div className="absolute right-0 top-full mt-2 w-48 glass rounded-xl overflow-hidden flex flex-col shadow-2xl z-50 animate-in slide-in-from-top-2 border border-white/10">
                          <button 
                            onClick={() => { handleSplitPage(); setIsDropdownOpen(false); }}
                            className="flex items-center gap-3 px-4 py-3 text-blue-400/60 hover:text-blue-400 hover:bg-white/5 transition-all text-[10px] uppercase font-bold tracking-widest text-left"
                          >
                            <SplitSquareHorizontal size={14} />
                            <span>Split Page</span>
                          </button>
                          <button 
                            disabled={currentPageIdx === pages.length - 1}
                            onClick={() => { handleMergeNext(); setIsDropdownOpen(false); }}
                            className="flex items-center gap-3 px-4 py-3 text-white/60 hover:text-white hover:bg-white/5 transition-all text-[10px] uppercase font-bold tracking-widest text-left disabled:opacity-20"
                          >
                            <Combine size={14} />
                            <span>Merge Next</span>
                          </button>
                          <button 
                            onClick={() => { handleDeletePage(); setIsDropdownOpen(false); }}
                            className="flex items-center gap-3 px-4 py-3 text-red-500/60 hover:text-red-400 hover:bg-white/5 transition-all text-[10px] uppercase font-bold tracking-widest text-left border-t border-white/5"
                          >
                            <Trash2 size={14} />
                            <span>Delete Page</span>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
                <button 
                  onClick={() => handleSave(currentPage.id, currentPage.editedText || currentPage.rawText, currentPage.chapterTitle || "", currentPage.pageNumber)}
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
                ref={textareaRef}
                className={`w-full ${isFullScreen ? 'h-[75vh]' : 'h-[500px]'} bg-transparent p-4 text-white/80 leading-relaxed font-serif text-lg focus:outline-none scrollbar-custom`}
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
