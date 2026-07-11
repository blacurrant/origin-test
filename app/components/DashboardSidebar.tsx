import React from "react";
import Link from "next/link";
import { 
  Search, 
  Home, 
  Zap, 
  TrendingUp, 
  Heart, 
  Sparkles, 
  LogOut,
  ChevronRight
} from "lucide-react";

export default function DashboardSidebar() {
  return (
    <div className="w-64 shrink-0 bg-[#0f0f0f] border-r border-zinc-800/50 flex flex-col h-screen text-sm overflow-hidden text-zinc-400 font-sans">
      {/* Header / Logo */}
      <div className="h-16 flex items-center px-6 border-b border-zinc-800/50 shrink-0">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-orange-600 to-orange-400 flex items-center justify-center shadow-lg shadow-orange-500/20 group-hover:shadow-orange-500/40 transition-all">
            <div className="w-2 h-2 bg-white rounded-sm rotate-45"></div>
          </div>
          <span className="font-bold text-white tracking-wide">Originkit</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 font-semibold uppercase tracking-widest ml-1">Test</span>
        </Link>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-8 scrollbar-thin scrollbar-thumb-zinc-800">
        
        {/* Search */}
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 group-focus-within:text-white transition-colors" />
          <input 
            type="text" 
            placeholder="Search Component..." 
            className="w-full bg-[#161616] border border-zinc-800/60 rounded-md py-2 pl-9 pr-12 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-zinc-700 transition-all"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <kbd className="bg-[#222] border border-zinc-700 text-[9px] font-mono px-1.5 py-0.5 rounded text-zinc-400">Ctrl + K</kbd>
          </div>
        </div>

        {/* Section: Get Started */}
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-2">Get Started</h3>
          <div className="space-y-0.5">
            <Link href="/" className="flex items-center gap-3 px-2 py-1.5 rounded-md text-zinc-300 hover:bg-[#1a1a1a] hover:text-white transition-colors">
              <Home className="w-4 h-4 text-zinc-500" />
              <span>Introduction</span>
            </Link>
            <Link href="/" className="flex items-center gap-3 px-2 py-1.5 rounded-md text-zinc-400 hover:bg-[#1a1a1a] hover:text-white transition-colors">
              <Zap className="w-4 h-4 text-zinc-500" />
              <span>Integrations</span>
            </Link>
          </div>
        </div>

        {/* Section: Explore */}
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-2">Explore</h3>
          <div className="space-y-0.5">
            <Link href="/" className="flex items-center gap-3 px-2 py-1.5 rounded-md text-zinc-400 hover:bg-[#1a1a1a] hover:text-white transition-colors">
              <TrendingUp className="w-4 h-4 text-zinc-500" />
              <span>Trending</span>
            </Link>
            <Link href="/" className="flex items-center gap-3 px-2 py-1.5 rounded-md text-zinc-400 hover:bg-[#1a1a1a] hover:text-white transition-colors">
              <Heart className="w-4 h-4 text-zinc-500" />
              <span>Featured</span>
            </Link>
            <Link href="/" className="flex items-center gap-3 px-2 py-1.5 rounded-md text-zinc-400 hover:bg-[#1a1a1a] hover:text-white transition-colors">
              <Sparkles className="w-4 h-4 text-zinc-500" />
              <span>New</span>
            </Link>
          </div>
        </div>

        {/* Section: Libraries */}
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 px-2">Libraries</h3>
          <div className="space-y-0.5">
            <Link href="/" className="flex items-center justify-between px-2 py-1.5 rounded-md text-zinc-300 bg-[#1a1a1a] font-medium transition-colors">
              <span>Animations</span>
              <span className="text-[10px] text-zinc-500 font-mono">10</span>
            </Link>
            <Link href="/" className="flex items-center justify-between px-2 py-1.5 rounded-md text-zinc-400 hover:bg-[#1a1a1a] hover:text-white transition-colors">
              <span>Background Animation</span>
              <span className="text-[10px] text-zinc-500 font-mono">5</span>
            </Link>
            <Link href="/" className="flex items-center justify-between px-2 py-1.5 rounded-md text-zinc-400 hover:bg-[#1a1a1a] hover:text-white transition-colors">
              <span>Button</span>
              <span className="text-[10px] text-zinc-500 font-mono">2</span>
            </Link>
            <Link href="/" className="flex items-center justify-between px-2 py-1.5 rounded-md text-zinc-600 hover:text-zinc-400 transition-colors pointer-events-none">
              <span>Image Gallery</span>
              <span className="text-[10px] text-zinc-700 font-mono">13</span>
            </Link>
          </div>
        </div>

      </div>

      {/* Footer: Sign In */}
      <div className="p-4 border-t border-zinc-800/50 bg-[#121212]">
        <button className="w-full flex items-center justify-center gap-2 bg-white hover:bg-zinc-200 text-black font-semibold py-2.5 rounded-md text-sm transition-colors group">
          <LogOut className="w-4 h-4 rotate-180 transition-transform group-hover:-translate-x-1" />
          <span>Sign In</span>
        </button>
      </div>
    </div>
  );
}
