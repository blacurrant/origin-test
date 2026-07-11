import React from "react";
import Link from "next/link";
import DashboardSidebar from "./components/DashboardSidebar";
import { Sparkles, Heart } from "lucide-react";

export default function DashboardHome() {
  return (
    <div className="flex w-screen h-screen overflow-hidden bg-[#0a0a0a] text-zinc-100 font-sans">
      {/* Sidebar */}
      <DashboardSidebar />

      {/* Main Content Area */}
      <div className="flex-1 relative flex flex-col h-full overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-800">
        
        {/* Top Banner Alert */}
        {/* <div className="p-8 pb-4">
          <div className="bg-[#1a1a1a] border border-zinc-800/80 rounded-md px-4 py-3 flex items-center justify-start text-xs font-mono text-zinc-300 w-fit">
            <span>Originkit is in Beta. Think something could be better?</span>
            <a href="#" className="ml-2 text-orange-500 hover:text-orange-400 hover:underline underline-offset-4 decoration-orange-500/50 transition-colors">
              Suggest an improvement
            </a>
          </div>
        </div> */}

        {/* Components Grid */}
        <div className="p-8 pt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Card 1: Type Tornado */}
            <Link 
              href="/tornado" 
              className="group relative aspect-video rounded-xl bg-zinc-900 border border-zinc-800/60 overflow-hidden hover:border-zinc-700 hover:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300"
            >
              {/* Thumbnail Graphic */}
              <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-[#0a1a14] to-zinc-950 flex flex-col items-center justify-center pointer-events-none p-6">
                
                {/* Decorative Pattern / Abstract shape mimicking a tornado */}
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent"></div>
                  {/* Subtle dots pattern */}
                  <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '16px 16px' }}></div>
                </div>

                <div className="relative z-10 flex flex-col items-center gap-3">
                  <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-2xl text-emerald-400 transform group-hover:scale-110 group-hover:-translate-y-2 transition-all duration-500 shadow-lg shadow-emerald-500/20">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <h2 className="text-3xl font-black text-white tracking-tighter uppercase drop-shadow-md group-hover:tracking-widest transition-all duration-500">
                    Tornado
                  </h2>
                </div>
              </div>
            </Link>

            {/* Card 2: Love Vortex */}
            <Link 
              href="/love" 
              className="group relative aspect-video rounded-xl bg-zinc-900 border border-zinc-800/60 overflow-hidden hover:border-zinc-700 hover:shadow-2xl hover:shadow-rose-500/10 transition-all duration-300"
            >
              {/* Thumbnail Graphic */}
              <div className="absolute inset-0 bg-gradient-to-br from-zinc-900 via-[#1a0a0f] to-zinc-950 flex flex-col items-center justify-center pointer-events-none p-6">
                
                {/* Decorative Pattern / Abstract shape */}
                <div className="absolute inset-0 opacity-20">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-rose-500/20 via-transparent to-transparent"></div>
                  {/* Subtle dots pattern */}
                  <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '16px 16px' }}></div>
                </div>

                <div className="relative z-10 flex flex-col items-center gap-3">
                  <div className="bg-rose-500/10 border border-rose-500/20 p-3 rounded-2xl text-rose-400 transform group-hover:scale-110 group-hover:-translate-y-2 transition-all duration-500 shadow-lg shadow-rose-500/20">
                    <Heart className="w-8 h-8 fill-rose-500/30" />
                  </div>
                  <h2 className="text-3xl font-black text-white tracking-tighter uppercase drop-shadow-md group-hover:tracking-widest transition-all duration-500">
                    Vortex
                  </h2>
                </div>
              </div>
            </Link>
            
            {/* Additional Empty Grid Slots (for aesthetic filling if desired) */}
            {[...Array(4)].map((_, i) => (
              <div key={i} className="group relative aspect-video rounded-xl bg-zinc-900/50 border border-zinc-800/30 border-dashed overflow-hidden flex items-center justify-center pointer-events-none opacity-50">
                <span className="text-zinc-600 font-mono text-[10px] uppercase tracking-widest font-bold">Coming Soon</span>
              </div>
            ))}

          </div>
        </div>
      </div>
    </div>
  );
}
