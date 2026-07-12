"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Heart,
  Settings,
  Activity,
  Wind,
  MousePointer,
  Maximize2,
  Minimize2,
  Tv,
} from "lucide-react";
import LoveVortexCanvas, {
  LoveVortexConfig,
  VortexPhase,
} from "../components/LoveVortexCanvas";

const INITIAL_CONFIG: LoveVortexConfig = {
  text: "LOVE",
  shapeType: "text",
  particleCount: 800,
  
  // Unused parameters kept for type compatibility
  swirlStrength: 0,
  vortexSpeed: 0,
  vortexForceMultiplier: 0,
  vortexRadiusFactor: 0,
  
  noiseStrength: 0,
  noiseScale: 0,
  
  // Easing Speed (stiffness acts as ease factor)
  stiffness: 0.07,
  damping: 0.92,
  
  // Theme
  colorPalette: "illustration",
  particleSize: 14,
  motionBlur: 0.0,
  particleType: "heart",
  
  // Mouse
  mouseMode: "repel",
  mouseRadius: 150,
  mouseStrength: 6,

  // Stop motion / Static options
  stopMotion: false,
  fixedVortex: true,
  spawnOutside: true,
  stopOnAssemble: true,
};

// Preset configurations for simple assembly animations
const PRESETS = {
  defaultLove: {
    name: "Classic Peach Love",
    config: {
      ...INITIAL_CONFIG,
      text: "LOVE",
      shapeType: "text" as const,
      colorPalette: "illustration" as const,
      particleType: "heart" as const,
      particleSize: 14,
    },
  },
  neonPink: {
    name: "Classic Pink Hearts",
    config: {
      ...INITIAL_CONFIG,
      text: "LOVE",
      shapeType: "text" as const,
      colorPalette: "pink" as const,
      particleType: "heart" as const,
      particleSize: 14,
    },
  },
  sunsetStar: {
    name: "Sunset Constellation",
    config: {
      ...INITIAL_CONFIG,
      shapeType: "star" as const,
      colorPalette: "sunset" as const,
      particleType: "circle" as const,
      particleSize: 12,
    },
  },
  goldenInfinity: {
    name: "Golden Infinity Loop",
    config: {
      ...INITIAL_CONFIG,
      shapeType: "infinity" as const,
      colorPalette: "gold" as const,
      particleType: "heart" as const,
      particleSize: 15,
    },
  },
  auroraRing: {
    name: "Aurora Borealis Ring",
    config: {
      ...INITIAL_CONFIG,
      shapeType: "ring" as const,
      colorPalette: "aurora" as const,
      particleType: "circle" as const,
      particleSize: 13,
    },
  },
};

export default function LoveVortexPage() {
  const [config, setConfig] = useState<LoveVortexConfig>(INITIAL_CONFIG);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isAutoLoop, setIsAutoLoop] = useState<boolean>(true);
  const [activePhase, setActivePhase] = useState<VortexPhase>("scatter");
  const [phaseProgress, setPhaseProgress] = useState<number>(0);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [keyReset, setKeyReset] = useState<number>(0); // Incremented to force re-render/reset the canvas

  // Read current active stage label
  const getPhaseLabel = (p: VortexPhase) => {
    switch (p) {
      case "scatter":
        return { label: "1. Spawning", desc: "Hearts waiting outside the screen frame", color: "text-blue-400" };
      case "assemble":
        return { label: "2. Assembling", desc: "Hearts fly straight inwards to form the word", color: "text-rose-400" };
      case "idle":
        return { label: "3. Holding", desc: "Hearts are static on the ground", color: "text-emerald-400" };
      case "disperse":
        return { label: "4. Dispersing", desc: "Hearts explode outwards off-screen", color: "text-amber-400" };
    }
  };

  const currentStage = getPhaseLabel(activePhase);

  const handleConfigChange = (key: keyof LoveVortexConfig, value: any) => {
    setConfig((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleApplyPreset = (presetKey: keyof typeof PRESETS) => {
    setConfig(PRESETS[presetKey].config);
    setKeyReset((prev) => prev + 1);
  };

  const handleResetSimulation = () => {
    setKeyReset((prev) => prev + 1);
    timeRefReset();
  };

  // Helper to reset canvas time variable if needed
  const timeRefReset = () => {
    // Canvas handles internal timing resets automatically when we force re-render via keyReset
  };

  // Synchronizes simulation state from Canvas back to UI during auto-loop
  const handleAutoLoopProgress = (phase: VortexPhase, progress: number) => {
    setActivePhase(phase);
    setPhaseProgress(progress);
  };

  // Handle phase toggle manually
  const handleManualPhaseSelect = (phase: VortexPhase) => {
    setIsAutoLoop(false);
    setActivePhase(phase);
    setPhaseProgress(0.5); // set to middle of phase
  };

  return (
    <div className="flex flex-col md:flex-row w-screen h-screen overflow-hidden bg-zinc-950 text-zinc-100 font-sans">
      {/* Sidebar - Controls & Customizer */}
      <div
        className={`${
          sidebarOpen ? "w-full md:w-96" : "w-0 overflow-hidden"
        } shrink-0 bg-zinc-950/80 backdrop-blur-xl border-r border-zinc-800/80 flex flex-col h-full transition-all duration-300 z-30`}
      >
        {/* Header */}
        <div className="p-5 border-b border-zinc-800/80 flex justify-between items-center bg-zinc-950/40">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500/20 animate-pulse" />
            <h1 className="font-extrabold text-sm uppercase tracking-widest bg-gradient-to-r from-rose-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Love Animation
            </h1>
          </div>
          <Link
            href="/"
            className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-white border border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 px-2 py-1 rounded transition-all"
          >
            <ArrowLeft className="w-3 h-3" />
            Back to Typography
          </Link>
        </div>

        {/* Form Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-zinc-800">
          {/* Preset Buttons */}
          <div className="space-y-2">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-rose-400" />
              Presets
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(PRESETS).map(([key, item]) => (
                <button
                  key={key}
                  onClick={() => handleApplyPreset(key as any)}
                  className="p-2 text-left bg-zinc-900/60 hover:bg-zinc-800/80 border border-zinc-800/50 rounded-lg text-[10px] font-semibold transition-all hover:scale-[1.02] active:scale-95"
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>

          {/* Section 1: Shape Target */}
          <div className="space-y-4 pt-3 border-t border-zinc-900">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-purple-400" />
              Shape & Points Target
            </h2>

            {/* Shape Selector */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-400">Target Shape Type</label>
              <div className="grid grid-cols-5 gap-1">
                {(["text", "heart", "star", "infinity", "ring"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => handleConfigChange("shapeType", type)}
                    className={`py-1.5 text-[9px] uppercase font-bold rounded border ${
                      config.shapeType === type
                        ? "bg-rose-500/20 border-rose-500 text-rose-300"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                    } transition-all`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Text Input */}
            {config.shapeType === "text" && (
              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-400">Target Text</label>
                <input
                  type="text"
                  value={config.text}
                  maxLength={12}
                  onChange={(e) => handleConfigChange("text", e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-rose-500 transition-colors"
                  placeholder="e.g. LOVE"
                />
              </div>
            )}

          </div>

          {/* Section 2: Easing velocity */}
          <div className="space-y-4 pt-3 border-t border-zinc-900">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-blue-400" />
              Animation Speed
            </h2>

            {/* Stiffness */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px]">
                <span className="text-zinc-400">Assemble Speed</span>
                <span className="text-white font-mono">{config.stiffness.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min={0.02}
                max={0.15}
                step={0.005}
                value={config.stiffness}
                onChange={(e) => handleConfigChange("stiffness", parseFloat(e.target.value))}
                className="w-full accent-rose-500 h-1 bg-zinc-850 rounded"
              />
            </div>
          </div>

          {/* Section 3: Render Aesthetics */}
          <div className="space-y-4 pt-3 border-t border-zinc-900">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Theme & Rendering
            </h2>

            {/* Palette */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-400">Color Palette</label>
              <select
                value={config.colorPalette}
                onChange={(e) => handleConfigChange("colorPalette", e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-rose-500 transition-all"
              >
                <option value="illustration">Peach Illustration</option>
                <option value="pink">Rose Pink & Magenta</option>
                <option value="cyberpunk">Cyberpunk Neon</option>
                <option value="sunset">Sunset Orange & Glow</option>
                <option value="gold">Royal Gold & Amber</option>
                <option value="aurora">Aurora Green & Blue</option>
                <option value="white">Pure White Glow</option>
              </select>
            </div>

            {/* Particle Type Toggle */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-400">Particle Shape</label>
              <div className="grid grid-cols-2 gap-2">
                {(["heart", "circle"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => handleConfigChange("particleType", type)}
                    className={`py-1.5 text-[10px] capitalize font-bold rounded border ${
                      config.particleType === type
                        ? "bg-rose-500/20 border-rose-500 text-rose-300"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400"
                    } transition-all`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Size Slider */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px]">
                <span className="text-zinc-400">Base Size</span>
                <span className="text-white font-mono">{config.particleSize}px</span>
              </div>
              <input
                type="range"
                min={8}
                max={30}
                step={1}
                value={config.particleSize}
                onChange={(e) => handleConfigChange("particleSize", parseInt(e.target.value))}
                className="w-full accent-rose-500 h-1 bg-zinc-850 rounded"
              />
            </div>

            {/* Motion Blur */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px]">
                <span className="text-zinc-400">Ghost Trails (Motion Blur)</span>
                <span className="text-white font-mono">{(config.motionBlur * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={0.5}
                step={0.01}
                value={config.motionBlur}
                onChange={(e) => handleConfigChange("motionBlur", parseFloat(e.target.value))}
                className="w-full accent-rose-500 h-1 bg-zinc-850 rounded"
              />
            </div>
          </div>

          {/* Section 5: Mouse Interaction */}
          <div className="space-y-4 pt-3 border-t border-zinc-900">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <MousePointer className="w-3.5 h-3.5 text-rose-400" />
              Mouse Interactions
            </h2>

            {/* Mouse Mode */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-zinc-400">Interactive Cursor Mode</label>
              <div className="grid grid-cols-4 gap-1">
                {(["none", "repel", "attract", "swirl"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => handleConfigChange("mouseMode", mode)}
                    className={`py-1.5 text-[9px] uppercase font-bold rounded border ${
                      config.mouseMode === mode
                        ? "bg-rose-500/20 border-rose-500 text-rose-300"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                    } transition-all`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Mouse Pull Strength */}
            {config.mouseMode !== "none" && (
              <>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400">Mouse Field Radius</span>
                    <span className="text-white font-mono">{config.mouseRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={300}
                    step={10}
                    value={config.mouseRadius}
                    onChange={(e) => handleConfigChange("mouseRadius", parseInt(e.target.value))}
                    className="w-full accent-rose-500 h-1 bg-zinc-850 rounded"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[10px]">
                    <span className="text-zinc-400">Mouse Force Strength</span>
                    <span className="text-white font-mono">{config.mouseStrength}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={15}
                    step={0.5}
                    value={config.mouseStrength}
                    onChange={(e) => handleConfigChange("mouseStrength", parseFloat(e.target.value))}
                    className="w-full accent-rose-500 h-1 bg-zinc-850 rounded"
                  />
                </div>
              </>
            )}
          </div>

          {/* Section 6: Stop Motion & Static Options */}
          <div className="space-y-4 pt-3 border-t border-zinc-900">
            <h2 className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Tv className="w-3.5 h-3.5 text-rose-400" />
              Stop Motion & Static Options
            </h2>

            <div className="space-y-3">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={config.stopMotion}
                  onChange={(e) => handleConfigChange("stopMotion", e.target.checked)}
                  className="rounded bg-zinc-900 border-zinc-800 accent-rose-500 w-4 h-4 transition-colors"
                />
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold text-zinc-200 group-hover:text-white transition-colors">Stop-Motion (12 FPS Jitter)</span>
                  <span className="text-[8px] text-zinc-500">Enable stepped frame updates for claymation aesthetic</span>
                </div>
              </label>



              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={config.spawnOutside}
                  onChange={(e) => handleConfigChange("spawnOutside", e.target.checked)}
                  className="rounded bg-zinc-900 border-zinc-800 accent-rose-500 w-4 h-4 transition-colors"
                />
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold text-zinc-200 group-hover:text-white transition-colors">Spawn Outside Viewport</span>
                  <span className="text-[8px] text-zinc-500">Force hearts to enter from off-screen boundaries</span>
                </div>
              </label>

              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={config.stopOnAssemble}
                  onChange={(e) => handleConfigChange("stopOnAssemble", e.target.checked)}
                  className="rounded bg-zinc-900 border-zinc-800 accent-rose-500 w-4 h-4 transition-colors"
                />
                <div className="flex flex-col">
                  <span className="text-[10px] font-semibold text-zinc-200 group-hover:text-white transition-colors">Freeze on Assemble</span>
                  <span className="text-[8px] text-zinc-500">Halt all heart drift movements once letters are formed</span>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Main Viewport */}
      <div className="flex-grow h-full relative flex flex-col min-w-0">
        
        {/* Toggle Panel Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute left-4 top-4 z-40 bg-zinc-950/80 backdrop-blur-md border border-zinc-800 text-zinc-400 hover:text-white p-2 rounded-lg pointer-events-auto transition-all shadow-xl"
          title="Toggle Controls Panel"
        >
          {sidebarOpen ? <Minimize2 className="w-4 h-4" /> : <Settings className="w-4 h-4" />}
        </button>

        {/* Global Timeline Status Header */}
        <div className="absolute top-4 left-16 right-4 z-20 flex justify-between items-center pointer-events-none gap-4">
          
          {/* Active Phase Badge & Details */}
          <div className="bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 px-4 py-2 rounded-xl flex items-center gap-3.5 pointer-events-auto shadow-2xl">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isPaused ? "bg-amber-400" : "bg-rose-400"}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isPaused ? "bg-amber-500" : "bg-rose-500"}`}></span>
            </span>
            <div className="flex flex-col">
              <span className={`text-[10px] uppercase font-bold tracking-wider font-mono ${currentStage?.color}`}>
                {currentStage?.label}
              </span>
              <span className="text-[9px] text-zinc-400">
                {currentStage?.desc}
              </span>
            </div>
          </div>

          {/* Quick Simulation controls */}
          <div className="bg-zinc-950/80 backdrop-blur-md border border-zinc-800/80 px-3 py-1.5 rounded-xl flex items-center gap-3 pointer-events-auto shadow-2xl">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="text-zinc-400 hover:text-white transition-colors"
              title={isPaused ? "Resume Animation" : "Pause Animation"}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              onClick={handleResetSimulation}
              className="text-zinc-400 hover:text-white transition-colors"
              title="Reset Simulation"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Core Live Canvas Render View */}
        <div className="flex-grow w-full h-full z-0">
          <LoveVortexCanvas
            key={keyReset}
            config={config}
            isPaused={isPaused}
            activePhase={activePhase}
            phaseProgress={phaseProgress}
            onAutoLoopProgress={handleAutoLoopProgress}
            isAutoLoop={isAutoLoop}
          />
        </div>

        {/* Bottom Floating Timeline scrub controller */}
        <div className="absolute bottom-6 left-6 right-6 z-25 bg-zinc-950/85 backdrop-blur-lg border border-zinc-800/85 rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row gap-5 items-center justify-between pointer-events-auto">
          
          {/* Toggle Loop and Manual Stage Selector */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsAutoLoop(!isAutoLoop)}
              className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all ${
                isAutoLoop
                  ? "bg-rose-500 border-rose-600 text-white shadow-lg shadow-rose-500/20"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              {isAutoLoop ? "Auto Timeline: Loop" : "Auto Timeline: Off"}
            </button>

            {/* Quick stage selector */}
            <div className="flex items-center gap-1 bg-zinc-900/60 p-1 border border-zinc-800/50 rounded-lg">
              {(["scatter", "assemble", "idle", "disperse"] as VortexPhase[]).map((p) => (
                <button
                  key={p}
                  onClick={() => handleManualPhaseSelect(p)}
                  className={`px-2 py-1 text-[9px] uppercase font-bold rounded transition-colors ${
                    activePhase === p && !isAutoLoop
                      ? "bg-rose-500 text-white"
                      : activePhase === p && isAutoLoop
                      ? "bg-zinc-850 text-rose-400"
                      : "text-zinc-500 hover:text-zinc-300"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline scrub track */}
          <div className="flex-1 w-full flex items-center gap-3">
            <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider">Scrub Stage</span>
            <div className="flex-grow relative flex items-center">
              <input
                type="range"
                min={0}
                max={1}
                step={0.005}
                disabled={isAutoLoop}
                value={phaseProgress}
                onChange={(e) => setPhaseProgress(parseFloat(e.target.value))}
                className="w-full accent-rose-500 h-1.5 bg-zinc-850 rounded cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              />
              {/* Pulse highlight on auto-loop progression */}
              {isAutoLoop && (
                <span
                  className="absolute pointer-events-none top-0 bottom-0 left-0 bg-rose-500/20 rounded transition-all duration-300"
                  style={{ width: `${phaseProgress * 100}%` }}
                />
              )}
            </div>
            <span className="text-[10px] text-zinc-400 font-mono w-10 text-right">
              {Math.round(phaseProgress * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
