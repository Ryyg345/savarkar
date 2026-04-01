"use client";

import { useState, useEffect } from "react";
import { Lock } from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    // Check local storage for session
    const auth = localStorage.getItem("adminAuth");
    if (auth === "true") {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === "Rta@109?") { // Hardcoded MVP passcode
      localStorage.setItem("adminAuth", "true");
      setIsAuthenticated(true);
    } else {
      setError(true);
      setPassword("");
    }
  };

  if (isAuthenticated === null) {
    return <div className="min-h-screen bg-transparent flex items-center justify-center text-white/20 uppercase tracking-widest text-xs font-bold animate-pulse">Verifying Credentials...</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-transparent">
        <form onSubmit={handleLogin} className="glass p-10 rounded-3xl w-full max-w-sm space-y-8 flex flex-col items-center border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.8)] relative overflow-hidden">
          <div className="absolute top-0 w-full h-1 bg-gradient-to-r from-transparent via-accent-gold to-transparent" />
          
          <div className="w-16 h-16 bg-accent-gold/10 rounded-full flex items-center justify-center text-accent-gold mb-4 border border-accent-gold/20">
            <Lock size={24} />
          </div>

          <div className="text-center space-y-2">
            <h1 className="heading-serif text-3xl font-bold text-white">Archives Admin</h1>
            <p className="text-[10px] uppercase font-black tracking-[0.3em] text-white/30">Restricted Access</p>
          </div>

          <div className="w-full space-y-4">
            <input 
              type="password"
              placeholder="Enter Passcode..."
              className={`w-full glass bg-white/5 border ${error ? 'border-red-500/50' : 'border-white/10'} rounded-xl py-3 px-4 text-center text-white outline-none focus:ring-1 focus:ring-accent-gold tracking-[0.5em] placeholder:tracking-normal font-mono`}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
            />
            {error && <p className="text-[10px] text-red-500 text-center uppercase font-bold tracking-widest mt-2 animate-pulse">Access Denied</p>}
          </div>

          <button type="submit" className="w-full bg-accent-gold text-black rounded-xl py-3 font-bold uppercase tracking-widest text-[10px] hover:bg-white transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)]">
            Authenticate
          </button>
        </form>
      </div>
    );
  }

  return (
    <>
      <div className="fixed top-24 right-10 z-50">
        <button 
          onClick={() => {
            localStorage.removeItem("adminAuth");
            setIsAuthenticated(false);
          }}
          className="glass px-4 py-2 rounded-xl text-[9px] uppercase font-bold tracking-widest text-red-400/60 hover:bg-red-500/10 hover:text-red-400 transition-all border border-red-500/20"
        >
          End Session
        </button>
      </div>
      {children}
    </>
  );
}
