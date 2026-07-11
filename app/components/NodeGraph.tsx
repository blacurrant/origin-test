"use client";

import React from "react";
import { TornadoConfig } from "./TypeTornadoCanvas";
import { Play, Pause, Activity, Copy, Type, Settings, Sliders, Palette, Zap } from "lucide-react";

interface NodeGraphProps {
  config: TornadoConfig;
  isPaused: boolean;
}

export default function NodeGraph({ config, isPaused }: NodeGraphProps) {
  return (
    <div className="flex flex-col h-full bg-zinc-950 p-6 overflow-y-auto text-zinc-100 font-mono text-xs">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800">
        <h3 className="text-sm font-semibold tracking-wider text-zinc-400 flex items-center gap-2 uppercase">
          <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
          Active Scene Graph
        </h3>
        <div className="flex items-center gap-2 bg-zinc-900 px-2 py-1 rounded border border-zinc-800">
          <div className={`w-2 h-2 rounded-full ${isPaused ? "bg-amber-500" : "bg-emerald-500 animate-ping"}`} />
          <span className="text-[10px] text-zinc-400 uppercase">{isPaused ? "Paused" : "Live"}</span>
        </div>
      </div>

      <p className="text-zinc-500 mb-6 leading-relaxed font-sans">
        Procedural node flow driving the Canvas viewport. Properties update in real-time.
      </p>

      {/* Visual Graph Layout */}
      <div className="relative flex flex-col gap-8 items-center py-4 w-full">
        {/* SVG Cable Overlay */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible">
          <path d="M 50 70 Q 50 140 100 140" fill="none" stroke="#27272a" strokeWidth="2" />
          <path d="M 50 70 Q 50 240 100 240" fill="none" stroke="#27272a" strokeWidth="2" />

          {!isPaused && (
            <>
              <circle r="3" fill="#10b981">
                <animateMotion path="M 50 70 Q 50 140 100 140" dur="2s" repeatCount="indefinite" />
              </circle>
              <circle r="3" fill="#10b981">
                <animateMotion path="M 50 70 Q 50 240 100 240" dur="2s" repeatCount="indefinite" />
              </circle>
            </>
          )}

          <path d="M 280 60 L 280 120" fill="none" stroke="#6366f1" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M 250 140 Q 300 140 320 180" fill="none" stroke="#f43f5e" strokeWidth="2" />
          <path d="M 250 240 Q 300 240 320 200" fill="none" stroke="#3b82f6" strokeWidth="2" />
          <path d="M 280 170 Q 280 320 190 320" fill="none" stroke="#10b981" strokeWidth="2" />
          <path d="M 400 190 Q 400 320 210 320" fill="none" stroke="#eab308" strokeWidth="2" />
        </svg>

        {/* TOP LAYER: Generators / Inputs */}
        <div className="flex gap-16 justify-between w-full z-10 px-4">
          {/* Time/Frame Behaviour */}
          <div className="flex flex-col bg-zinc-900 border border-zinc-800 rounded-lg p-3 w-40 shadow-lg">
            <div className="flex items-center gap-1.5 text-zinc-400 font-bold border-b border-zinc-800 pb-1.5 mb-2">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>Frame [Time]</span>
            </div>
            <div className="text-[10px] text-zinc-500 space-y-1">
              <div>Output: Time (s)</div>
              <div className="text-emerald-400 font-semibold">{isPaused ? "STATIONARY" : "INCREMENTING"}</div>
            </div>
          </div>

          {/* Index to Color utility */}
          <div className="flex flex-col bg-zinc-900 border border-zinc-800 rounded-lg p-3 w-44 shadow-lg">
            <div className="flex items-center gap-1.5 text-zinc-400 font-bold border-b border-zinc-800 pb-1.5 mb-2">
              <Palette className="w-3.5 h-3.5 text-indigo-400" />
              <span>Index To Color</span>
            </div>
            <div className="text-[10px] text-zinc-500 space-y-1">
              <div>Mode: <span className="text-indigo-400">{config.colorMode}</span></div>
              {config.colorMode === "preset-gradient" && (
                <div>Preset: <span className="text-zinc-300 font-semibold">{config.presetGradient}</span></div>
              )}
              {config.colorMode === "solid" && (
                <div className="flex items-center gap-1">
                  Color: 
                  <span 
                    className="w-2.5 h-2.5 rounded-sm inline-block border border-zinc-700" 
                    style={{ backgroundColor: config.solidColor }} 
                  />
                  <span className="text-zinc-300 font-semibold">{config.solidColor}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MIDDLE LAYER: Modulators & Shapes */}
        <div className="grid grid-cols-3 gap-4 w-full z-10">
          {/* Wave Flutter (Wind) */}
          <div className="flex flex-col bg-zinc-900 border border-zinc-800 rounded-lg p-3 shadow-lg">
            <div className="flex items-center gap-1.5 text-zinc-400 font-bold border-b border-zinc-800 pb-1.5 mb-2">
              <Sliders className="w-3.5 h-3.5 text-rose-400" />
              <span className="truncate">Wave Flutter</span>
            </div>
            <div className="text-[10px] text-zinc-500 space-y-1 font-sans">
              <div className="flex justify-between">
                <span>Amplitude:</span>
                <span className="text-rose-400 font-mono font-bold">{config.waveAmp}px</span>
              </div>
              <div className="flex justify-between">
                <span>Speed:</span>
                <span className="text-zinc-300 font-mono">{config.waveFreq} rad/s</span>
              </div>
              <div className="flex justify-between">
                <span>Stagger:</span>
                <span className="text-zinc-300 font-mono">{config.waveStagger}</span>
              </div>
            </div>
          </div>

          {/* Text Shape Node */}
          <div className="flex flex-col bg-zinc-900 border border-zinc-800 rounded-lg p-3 shadow-lg self-center">
            <div className="flex items-center gap-1.5 text-zinc-400 font-bold border-b border-zinc-800 pb-1.5 mb-2">
              <Type className="w-3.5 h-3.5 text-violet-400" />
              <span>Text Shape</span>
            </div>
            <div className="text-[10px] text-zinc-500 space-y-1">
              <div>String: <span className="text-zinc-100 font-bold font-sans">"{config.text}"</span></div>
              <div>Font: <span className="text-zinc-300 font-sans">{config.fontFamily}</span></div>
              <div>Font Size: <span className="text-zinc-300 font-mono">{config.fontSize}px</span></div>
            </div>
          </div>

          {/* Funnel Geometry Node */}
          <div className="flex flex-col bg-zinc-900 border border-zinc-800 rounded-lg p-3 shadow-lg">
            <div className="flex items-center gap-1.5 text-zinc-400 font-bold border-b border-zinc-800 pb-1.5 mb-2">
              <Settings className="w-3.5 h-3.5 text-sky-400" />
              <span className="truncate">Funnel Geometry</span>
            </div>
            <div className="text-[10px] text-zinc-500 space-y-1 font-sans">
              <div className="flex justify-between">
                <span>Radius (Min/Max):</span>
                <span className="text-sky-400 font-mono font-bold">{config.funnelMinRadius}/{config.funnelMaxRadius}</span>
              </div>
              <div className="flex justify-between">
                <span>Exponent:</span>
                <span className="text-zinc-300 font-mono">{config.funnelExponent}</span>
              </div>
              <div className="flex justify-between">
                <span>Scale (Min/Max):</span>
                <span className="text-zinc-300 font-mono">{config.funnelMinScale}/{config.funnelMaxScale}</span>
              </div>
            </div>
          </div>
        </div>

        {/* SUB-MESH LAYER: Character Mapping */}
        <div className="flex justify-center w-full z-10">
          <div className="flex flex-col bg-zinc-900 border border-zinc-850 rounded-lg p-3 w-52 shadow-lg">
            <div className="flex items-center gap-1.5 text-zinc-400 font-bold border-b border-zinc-800 pb-1.5 mb-2">
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>Volumetric Projection</span>
            </div>
            <div className="text-[10px] text-zinc-500 space-y-1">
              <div>Target: <span className="text-zinc-300 font-bold">Cylindrical Coord + Depth Sort</span></div>
              <div>Input deformation: <span className="text-rose-400">Organic Drift & Flutter</span></div>
            </div>
          </div>
        </div>

        {/* BOTTOM LAYER: Duplicator (Final Output) */}
        <div className="flex justify-center w-full z-10 mt-2">
          <div className="flex flex-col bg-zinc-900 border border-zinc-700 border-opacity-70 rounded-lg p-4 w-60 shadow-xl ring-2 ring-emerald-500 ring-opacity-20">
            <div className="flex items-center justify-between text-zinc-300 font-bold border-b border-zinc-800 pb-2 mb-3">
              <div className="flex items-center gap-1.5">
                <Copy className="w-4 h-4 text-emerald-400" />
                <span>3D Particle System</span>
              </div>
              <span className="text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-1.5 py-0.5 rounded font-mono">Output</span>
            </div>
            <div className="text-[10px] text-zinc-500 space-y-1.5">
              <div className="flex justify-between">
                <span>Rows × Cols:</span>
                <span className="text-zinc-100 font-bold font-mono">{config.rows} × {config.cols}</span>
              </div>
              <div className="flex justify-between">
                <span>Wraps (Spiral):</span>
                <span className="text-zinc-300 font-mono">{config.wraps}</span>
              </div>
              <div className="flex justify-between">
                <span>Twist Angle:</span>
                <span className="text-zinc-300 font-mono">{config.twistAngle}°</span>
              </div>
              <div className="flex justify-between">
                <span>Spin Speed:</span>
                <span className="text-zinc-300 font-mono">{config.spinSpeed} rad/s</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cavalry Connection Legend */}
      <div className="mt-8 p-4 bg-zinc-900 border border-zinc-850 rounded-lg">
        <h4 className="font-semibold text-zinc-300 mb-2 flex items-center gap-1">
          <Zap className="w-3.5 h-3.5 text-amber-500" />
          Cavalry Paradigm
        </h4>
        <p className="text-[11px] text-zinc-500 leading-relaxed font-sans">
          This simulation behaves like a volumetric particle field of stacked rings. The characters
          live in cylindrical coordinates, spinning, twisting, and drifting with true perspective projection and back-to-front depth sorting.
        </p>
      </div>
    </div>
  );
}
