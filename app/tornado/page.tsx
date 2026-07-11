"use client";

import React, { useState } from "react";
import Link from "next/link";
import TypeTornadoCanvas, { TornadoConfig } from "../components/TypeTornadoCanvas";
import Sidebar, { PRESETS } from "../components/Sidebar";
import { Sparkles, HelpCircle, Code, ChevronRight, Heart, ArrowLeft } from "lucide-react";

export default function Home() {
  const [config, setConfig] = useState<TornadoConfig>(PRESETS.tornado.config);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [showGuide, setShowGuide] = useState<boolean>(true);

  const handleConfigChange = (updated: Partial<TornadoConfig>) => {
    setConfig((prev) => ({ ...prev, ...updated }));
  };

  return (
    <div className="flex flex-col md:flex-row w-screen h-screen overflow-hidden bg-zinc-950 text-zinc-100 font-sans">
      {/* Settings & Sidebar Panel */}
      <Sidebar
        config={config}
        onChange={handleConfigChange}
        isPaused={isPaused}
        setIsPaused={setIsPaused}
      />

      {/* Main Preview Area */}
      <div className="flex-1 relative h-full flex flex-col">
        {/* Top Floating Glassmorphic Header */}
        <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-center pointer-events-none">
          {/* Node Status Badge */}
          <div className="bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 px-3 py-1.5 rounded-full flex items-center gap-2 pointer-events-auto shadow-xl">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isPaused ? "bg-amber-400" : "bg-emerald-400"}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isPaused ? "bg-amber-500" : "bg-emerald-500"}`}></span>
            </span>
            <span className="text-[10px] uppercase font-bold tracking-wider font-mono text-zinc-300">
              Canvas Node: {config.text} ({config.rows}x{config.cols} Grid)
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <Link
              href="/"
              className="bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 text-zinc-400 hover:text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-xl text-[10px] font-bold uppercase tracking-wider transition-all"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </Link>
            <Link
              href="/love"
              className="bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 hover:border-rose-500 text-rose-300 hover:text-rose-200 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-xl text-[10px] font-bold uppercase tracking-wider transition-all"
            >
              <Heart className="w-3.5 h-3.5 fill-rose-500/25" />
              Love Animation
            </Link>

            <button
              onClick={() => setShowGuide(!showGuide)}
              className="bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 text-zinc-400 hover:text-white px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-xl text-[10px] font-bold uppercase tracking-wider transition-all"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {showGuide ? "Hide Info" : "Show Info"}
            </button>
          </div>
        </div>

        {/* Live Canvas Viewport */}
        <div className="flex-grow w-full h-full z-0">
          <TypeTornadoCanvas config={config} isPaused={isPaused} />
        </div>

        {/* Floating Quick Info Panel */}
        {showGuide && (
          <div className="absolute bottom-6 right-6 max-w-sm bg-zinc-950/85 backdrop-blur-lg border border-zinc-800/85 rounded-xl p-5 shadow-2xl z-20 transition-all font-sans leading-relaxed">
            <div className="flex items-start gap-3">
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg text-emerald-400 shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Cavalry Typographic Engine</h4>
                <p className="text-[11px] text-zinc-400">
                  This component models a Cavalry scene graph. Each character of the duplicated word is 
                  modulated independently over time.
                </p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-[10px] text-zinc-500">
              <div className="flex items-center gap-1 font-mono">
                <Code className="w-3 h-3 text-zinc-650" />
                <span>Next.js + TailwindCSS v4</span>
              </div>
              <a
                href="https://scenery.io/scenes/type-tornado-pSpd3fuQxcm"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-400 hover:text-emerald-300 font-semibold hover:underline flex items-center gap-0.5"
              >
                Original Scenery Link
                <ChevronRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
