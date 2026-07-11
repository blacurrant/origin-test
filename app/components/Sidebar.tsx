"use client";

import React, { useState } from "react";
import { TornadoConfig, PRESET_GRADIENTS } from "./TypeTornadoCanvas";
import NodeGraph from "./NodeGraph";
import { 
  Play, Pause, Sliders, Palette, Zap, Type, 
  RotateCw, HelpCircle, Layers, Sparkles, RefreshCw
} from "lucide-react";

export const PRESETS: Record<string, { name: string; description: string; config: TornadoConfig }> = {
  tornado: {
    name: "Volumetric Hourglass Vortex",
    description: "High-density spinning particle vortex constrained to a rotating hourglass.",
    config: {
      text: "NISHANT",
      fontFamily: "sans-serif",
      fontSize: 8,
      fontWeight: "normal",
      charSpacing: 195,
      strands: 0,
      rows: 49,
      cols: 44,
      wraps: 3.5,
      verticalSpacing: 16.0,
      depthPerspective: 850,
      funnelMinRadius: 261,
      funnelMaxRadius: 283,
      funnelExponent: 3.0,
      funnelMinScale: 0.55,
      funnelMaxScale: 1.5,
      twistAngle: 200,
      spinSpeed: 1.1,
      waveAmp: 41,
      waveFreq: 2.3,
      waveStagger: 0.51,
      colorMode: "preset-gradient",
      presetGradient: "monochrome",
      customStartColor: "#ffffff",
      customEndColor: "#aaaaaa",
      solidColor: "#ffffff",
      colorCycleSpeed: 0.0,
      motionBlur: false,
      blurOpacity: 0.75,
    },
  },
  helix: {
    name: "Classic DNA Double Helix",
    description: "A double-helix particle spiral of letters with organic wave drift.",
    config: {
      text: "DREAM",
      fontFamily: "sans-serif",
      fontSize: 60,
      fontWeight: "bold",
      charSpacing: 100,
      strands: 2, // 2 distinct strands for DNA Double Helix!
      rows: 60,
      cols: 12,
      wraps: 2.0,
      verticalSpacing: 7.0,
      depthPerspective: 800,
      funnelMinRadius: 80,
      funnelMaxRadius: 160,
      funnelExponent: 1.0,
      funnelMinScale: 0.7,
      funnelMaxScale: 1.3,
      twistAngle: 360,
      spinSpeed: 0.8,
      waveAmp: 15,
      waveFreq: 3.0,
      waveStagger: 0.25,
      colorMode: "preset-gradient",
      presetGradient: "cavalry",
      customStartColor: "#ff007f",
      customEndColor: "#00f5ff",
      solidColor: "#ffffff",
      colorCycleSpeed: 0.3,
      motionBlur: true,
      blurOpacity: 0.85,
    },
  },
  cylinder: {
    name: "Matrix Code Cylinder",
    description: "Glowing particle loops forming a perfect cylindrical scroll.",
    config: {
      text: "1010110",
      fontFamily: "sans-serif",
      fontSize: 50,
      fontWeight: "bold",
      charSpacing: 100,
      strands: 0,
      rows: 80,
      cols: 20,
      wraps: 1.0,
      verticalSpacing: 5.5,
      depthPerspective: 700,
      funnelMinRadius: 150,
      funnelMaxRadius: 150,
      funnelExponent: 1.0,
      funnelMinScale: 1.0,
      funnelMaxScale: 1.0,
      twistAngle: 0,
      spinSpeed: 0.5,
      waveAmp: 2,
      waveFreq: 1.0,
      waveStagger: 0.05,
      colorMode: "preset-gradient",
      presetGradient: "aurora",
      customStartColor: "#ff007f",
      customEndColor: "#00f5ff",
      solidColor: "#ffffff",
      colorCycleSpeed: 0.5,
      motionBlur: true,
      blurOpacity: 0.8,
    },
  },
};

interface SidebarProps {
  config: TornadoConfig;
  onChange: (updated: Partial<TornadoConfig>) => void;
  isPaused: boolean;
  setIsPaused: (paused: boolean) => void;
}

export default function Sidebar({ config, onChange, isPaused, setIsPaused }: SidebarProps) {
  const [activeTab, setActiveTab] = useState<"controls" | "presets" | "graph">("controls");

  const updateProp = <K extends keyof TornadoConfig>(key: K, value: TornadoConfig[K]) => {
    onChange({ [key]: value });
  };

  const handlePresetSelect = (presetKey: string) => {
    onChange(PRESETS[presetKey].config);
  };

  return (
    <div className="w-full md:w-[420px] h-full bg-zinc-900 border-r border-zinc-800 flex flex-col z-10 shrink-0 text-zinc-200">
      {/* Header */}
      <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-400" />
            Volumetric Type Tornado
          </h1>
          <p className="text-xs text-zinc-400 mt-1 font-sans">
            3D Cylindrical Particle Vortex
          </p>
        </div>

        {/* Play/Pause Button */}
        <button
          onClick={() => setIsPaused(!isPaused)}
          className={`p-2.5 rounded-lg border transition-all flex items-center justify-center ${
            isPaused
              ? "bg-emerald-500 bg-opacity-10 text-emerald-400 border-emerald-500 border-opacity-30 hover:bg-opacity-20"
              : "bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700"
          }`}
          title={isPaused ? "Play" : "Pause"}
        >
          {isPaused ? <Play className="w-4 h-4 fill-emerald-400" /> : <Pause className="w-4 h-4 fill-zinc-300" />}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-zinc-800 bg-zinc-950 px-2 py-1 gap-1">
        <button
          onClick={() => setActiveTab("controls")}
          className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "controls"
              ? "bg-zinc-850 text-white font-bold"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Controls
        </button>
        <button
          onClick={() => setActiveTab("presets")}
          className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "presets"
              ? "bg-zinc-850 text-white font-bold"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Presets
        </button>
        <button
          onClick={() => setActiveTab("graph")}
          className={`flex-1 py-2 px-3 text-xs font-medium rounded-md transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "graph"
              ? "bg-zinc-850 text-white font-bold"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900"
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          Node Graph
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto bg-zinc-900/50">
        {activeTab === "controls" && (
          <div className="p-6 space-y-6">
            {/* TEXT SETTINGS */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 border-b border-zinc-800/60 pb-2">
                <Type className="w-4 h-4 text-violet-400" />
                Text Node
              </h3>
              
              <div className="space-y-3">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-zinc-400">Content String</label>
                  <input
                    type="text"
                    value={config.text}
                    onChange={(e) => updateProp("text", e.target.value.toUpperCase())}
                    className="bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700 tracking-wide font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Font Size</span>
                      <span className="text-zinc-300 font-mono">{config.fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min="8"
                      max="300"
                      step="1"
                      value={config.fontSize}
                      onChange={(e) => updateProp("fontSize", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Font Weight</span>
                      <span className="text-zinc-300 font-mono capitalize">{config.fontWeight}</span>
                    </div>
                    <select
                      value={config.fontWeight}
                      onChange={(e) => updateProp("fontWeight", e.target.value)}
                      className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-zinc-700"
                    >
                      <option value="normal">Normal</option>
                      <option value="500">Medium</option>
                      <option value="bold">Bold</option>
                      <option value="900">Black</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 w-1/2">
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Letter Spacing</span>
                    <span className="text-zinc-300 font-mono">{config.charSpacing}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="250"
                    step="5"
                    value={config.charSpacing}
                    onChange={(e) => updateProp("charSpacing", Number(e.target.value))}
                    className="accent-emerald-400 h-1"
                  />
                </div>
              </div>
            </div>

            {/* CYLINDRICAL LAYOUT */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 border-b border-zinc-800/60 pb-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                Cylindrical Ring Layout
              </h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Rings (Height)</span>
                      <span className="text-emerald-400 font-bold font-mono">{config.rows}</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="150"
                      value={config.rows}
                      onChange={(e) => updateProp("rows", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Glyphs / Ring</span>
                      <span className="text-emerald-400 font-bold font-mono">{config.cols}</span>
                    </div>
                    <input
                      type="range"
                      min="4"
                      max="60"
                      value={config.cols}
                      onChange={(e) => updateProp("cols", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Wraps (Spiral)</span>
                      <span className="text-zinc-300 font-mono">{config.wraps.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="4.0"
                      step="0.1"
                      value={config.wraps}
                      onChange={(e) => updateProp("wraps", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Line Height</span>
                      <span className="text-zinc-300 font-mono">{config.verticalSpacing}px</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="20"
                      step="0.5"
                      value={config.verticalSpacing}
                      onChange={(e) => updateProp("verticalSpacing", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Perspective Z</span>
                      <span className="text-zinc-300 font-mono">{config.depthPerspective}</span>
                    </div>
                    <input
                      type="range"
                      min="350"
                      max="1500"
                      step="50"
                      value={config.depthPerspective}
                      onChange={(e) => updateProp("depthPerspective", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Helix Strands</span>
                      <span className="text-emerald-400 font-bold font-mono">
                        {config.strands === 0 ? "Continuous" : `${config.strands} Strands`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="6"
                      step="1"
                      value={config.strands}
                      onChange={(e) => updateProp("strands", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* FUNNEL & SHAPE */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 border-b border-zinc-800/60 pb-2">
                <RefreshCw className="w-4 h-4 text-emerald-400" />
                Funnel Geometry
              </h3>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Bottom Radius</span>
                      <span className="text-zinc-300 font-mono">{config.funnelMinRadius}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="400"
                      value={config.funnelMinRadius}
                      onChange={(e) => updateProp("funnelMinRadius", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Top Radius</span>
                      <span className="text-zinc-300 font-mono">{config.funnelMaxRadius}px</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="400"
                      value={config.funnelMaxRadius}
                      onChange={(e) => updateProp("funnelMaxRadius", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Funnel Flare Exponent</span>
                    <span className="text-zinc-300 font-mono">{config.funnelExponent.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="3.5"
                    step="0.1"
                    value={config.funnelExponent}
                    onChange={(e) => updateProp("funnelExponent", Number(e.target.value))}
                    className="accent-emerald-400 h-1"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Bottom Scale</span>
                      <span className="text-zinc-300 font-mono">{config.funnelMinScale}</span>
                    </div>
                    <input
                      type="range"
                      min="0.05"
                      max="1.0"
                      step="0.05"
                      value={config.funnelMinScale}
                      onChange={(e) => updateProp("funnelMinScale", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Top Scale</span>
                      <span className="text-zinc-300 font-mono">{config.funnelMaxScale}</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="3.0"
                      step="0.05"
                      value={config.funnelMaxScale}
                      onChange={(e) => updateProp("funnelMaxScale", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* DEFORMATION & MOTION */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 border-b border-zinc-800/60 pb-2">
                <RotateCw className="w-4 h-4 text-amber-400" />
                Vortex Twist & Spin
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Twist Angle</span>
                    <span className="text-zinc-300 font-mono">{config.twistAngle}°</span>
                  </div>
                  <input
                    type="range"
                    min="-360"
                    max="360"
                    step="5"
                    value={config.twistAngle}
                    onChange={(e) => updateProp("twistAngle", Number(e.target.value))}
                    className="accent-emerald-400 h-1"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Spin Speed</span>
                    <span className="text-zinc-300 font-mono">{config.spinSpeed.toFixed(1)} rad/s</span>
                  </div>
                  <input
                    type="range"
                    min="-3"
                    max="3"
                    step="0.05"
                    value={config.spinSpeed}
                    onChange={(e) => updateProp("spinSpeed", Number(e.target.value))}
                    className="accent-emerald-400 h-1"
                  />
                </div>
              </div>
            </div>

            {/* WAVE FLUTTER (WIND NOISE) */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 border-b border-zinc-800/60 pb-2">
                <Sliders className="w-4 h-4 text-rose-450" />
                Organic Centerline Drift (Wave)
              </h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Flutter Amp</span>
                      <span className="text-zinc-300 font-mono">{config.waveAmp}px</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="60"
                      value={config.waveAmp}
                      onChange={(e) => updateProp("waveAmp", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Frequency</span>
                      <span className="text-zinc-300 font-mono">{config.waveFreq.toFixed(1)} rad/s</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="8"
                      step="0.1"
                      value={config.waveFreq}
                      onChange={(e) => updateProp("waveFreq", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 w-1/2">
                  <div className="flex justify-between text-[11px] text-zinc-400">
                    <span>Wave Stagger</span>
                    <span className="text-zinc-300 font-mono">{config.waveStagger.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={config.waveStagger}
                    onChange={(e) => updateProp("waveStagger", Number(e.target.value))}
                    className="accent-emerald-400 h-1"
                  />
                </div>
              </div>
            </div>

            {/* COLOR & RENDER SETTINGS */}
            <div className="space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 border-b border-zinc-800/60 pb-2">
                <Palette className="w-4 h-4 text-indigo-400" />
                Color & Motion Blur
              </h3>
              
              <div className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] text-zinc-400">Color Mode</label>
                  <select
                    value={config.colorMode}
                    onChange={(e) => updateProp("colorMode", e.target.value as TornadoConfig["colorMode"])}
                    className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1.5 text-xs text-white focus:outline-none focus:border-zinc-700"
                  >
                    <option value="preset-gradient">Preset Gradients</option>
                    <option value="custom-gradient">Custom 2-Stop Gradient</option>
                    <option value="solid">Solid Color</option>
                    <option value="rainbow">Holographic Rainbow</option>
                  </select>
                </div>

                {/* Preset Gradient Selection */}
                {config.colorMode === "preset-gradient" && (
                  <div className="flex flex-col gap-2">
                    <label className="text-[11px] text-zinc-400">Select Preset Gradient</label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {Object.keys(PRESET_GRADIENTS).map((key) => (
                        <button
                          key={key}
                          onClick={() => updateProp("presetGradient", key)}
                          className={`p-1 rounded border transition-all flex flex-col gap-1 items-center bg-zinc-950 ${
                            config.presetGradient === key ? "border-emerald-500" : "border-zinc-850 hover:border-zinc-700"
                          }`}
                        >
                          <div
                            className="w-full h-3.5 rounded-sm"
                            style={{
                              background: `linear-gradient(90deg, ${PRESET_GRADIENTS[key].join(", ")})`,
                            }}
                          />
                          <span className="text-[9px] capitalize text-zinc-400">{key}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Custom Gradient Options */}
                {config.colorMode === "custom-gradient" && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] text-zinc-400">Start Color</label>
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={config.customStartColor}
                          onChange={(e) => updateProp("customStartColor", e.target.value)}
                          className="bg-transparent border-0 w-8 h-8 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={config.customStartColor}
                          onChange={(e) => updateProp("customStartColor", e.target.value)}
                          className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-2xs text-center text-white w-20"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[11px] text-zinc-400">End Color</label>
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={config.customEndColor}
                          onChange={(e) => updateProp("customEndColor", e.target.value)}
                          className="bg-transparent border-0 w-8 h-8 rounded cursor-pointer"
                        />
                        <input
                          type="text"
                          value={config.customEndColor}
                          onChange={(e) => updateProp("customEndColor", e.target.value)}
                          className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-2xs text-center text-white w-20"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Solid Color Option */}
                {config.colorMode === "solid" && (
                  <div className="flex flex-col gap-1.5 w-1/2">
                    <label className="text-[11px] text-zinc-400">Solid Color</label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="color"
                        value={config.solidColor}
                        onChange={(e) => updateProp("solidColor", e.target.value)}
                        className="bg-transparent border-0 w-8 h-8 rounded cursor-pointer"
                      />
                      <input
                        type="text"
                        value={config.solidColor}
                        onChange={(e) => updateProp("solidColor", e.target.value)}
                        className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-2xs text-center text-white w-20"
                      />
                    </div>
                  </div>
                )}

                {/* Color Cycle Speed */}
                {config.colorMode !== "solid" && (
                  <div className="flex flex-col gap-1.5 w-1/2">
                    <div className="flex justify-between text-[11px] text-zinc-400">
                      <span>Color Cycle Speed</span>
                      <span className="text-zinc-300 font-mono">{config.colorCycleSpeed}</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="2"
                      step="0.05"
                      value={config.colorCycleSpeed}
                      onChange={(e) => updateProp("colorCycleSpeed", Number(e.target.value))}
                      className="accent-emerald-400 h-1"
                    />
                  </div>
                )}

                {/* Motion Blur Trail */}
                <div className="pt-2 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold text-white">Motion Blur Trails</span>
                      <span className="text-[10px] text-zinc-500">Enable frame blending paths</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={config.motionBlur}
                      onChange={(e) => updateProp("motionBlur", e.target.checked)}
                      className="accent-emerald-400 w-4 h-4 cursor-pointer"
                    />
                  </div>

                  {config.motionBlur && (
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-[11px] text-zinc-400">
                        <span>Trail Length (Opacity)</span>
                        <span className="text-zinc-300 font-mono">{Math.round(config.blurOpacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="0.96"
                        step="0.01"
                        value={config.blurOpacity}
                        onChange={(e) => updateProp("blurOpacity", Number(e.target.value))}
                        className="accent-emerald-400 h-1"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRESETS TAB */}
        {activeTab === "presets" && (
          <div className="p-6 space-y-4">
            <p className="text-xs text-zinc-400 mb-4 font-sans leading-relaxed">
              Instantly configure all node properties with ready-to-run Cavalry motion templates.
            </p>
            <div className="flex flex-col gap-3">
              {Object.keys(PRESETS).map((key) => {
                const preset = PRESETS[key];
                const isActive = config.text === preset.config.text && 
                                 config.verticalSpacing === preset.config.verticalSpacing &&
                                 config.rows === preset.config.rows &&
                                 config.cols === preset.config.cols &&
                                 config.twistAngle === preset.config.twistAngle;
                
                return (
                  <button
                    key={key}
                    onClick={() => handlePresetSelect(key)}
                    className={`text-left p-4 rounded-xl border transition-all flex flex-col gap-2 relative overflow-hidden ${
                      isActive 
                        ? "bg-emerald-500/10 border-emerald-500/30 text-white" 
                        : "bg-zinc-950/60 border-zinc-800/80 hover:border-zinc-700/80 text-zinc-300"
                    }`}
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="text-xs font-bold uppercase tracking-wider">{preset.name}</span>
                      {isActive && (
                        <span className="text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/20">
                          Active
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-zinc-400 leading-relaxed font-sans">{preset.description}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* NODE GRAPH TAB */}
        {activeTab === "graph" && (
          <div className="h-full flex flex-col">
            <div className="p-4 border-b border-zinc-850 bg-zinc-950/50 flex justify-between items-center shrink-0">
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 font-mono">
                Active Node Graph Visualizer
              </span>
            </div>
            <div className="flex-1 min-h-[300px]">
              <NodeGraph config={config} isPaused={isPaused} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
