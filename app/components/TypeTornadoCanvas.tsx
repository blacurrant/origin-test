"use client";

import React, { useRef, useEffect, useMemo } from "react";

export interface TornadoConfig {
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  charSpacing: number;      // horizontal letter spacing multiplier (%)
  strands: number;          // number of distinct helical strands (0 = continuous)
  
  // Sheet topology
  rows: number;             // vertical subdivisions of the paper sheet
  cols: number;             // horizontal subdivisions of the paper sheet
  wraps: number;            // how many times the sheet wraps around (e.g. 1.0 = cylinder, 2.0 = double roll)
  verticalSpacing: number;  // height of the sheet
  depthPerspective: number;

  // Funnel Shape
  funnelMinRadius: number;
  funnelMaxRadius: number;
  funnelExponent: number;
  funnelMinScale: number;
  funnelMaxScale: number;

  // Deformation & Animation
  twistAngle: number;       // twist shear from bottom to top (degrees)
  spinSpeed: number;        // rotation speed of the sheet
  
  // Wave/Wind Wobble of the sheet
  waveAmp: number;          // amplitude of flutter/wave in the paper
  waveFreq: number;         // speed of flutter
  waveStagger: number;      // wave movement along the sheet

  // Color & Trails
  colorMode: "preset-gradient" | "custom-gradient" | "solid" | "rainbow";
  presetGradient: string;
  customStartColor: string;
  customEndColor: string;
  solidColor: string;
  colorCycleSpeed: number;

  motionBlur: boolean;
  blurOpacity: number;
}

interface TypeTornadoCanvasProps {
  config: TornadoConfig;
  isPaused: boolean;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) }
    : null;
}

function lerpColor(c1: string, c2: string, factor: number): string {
  const rgb1 = hexToRgb(c1) || { r: 255, g: 255, b: 255 };
  const rgb2 = hexToRgb(c2) || { r: 0, g: 0, b: 0 };
  return `rgb(${Math.round(rgb1.r + (rgb2.r - rgb1.r) * factor)},${Math.round(rgb1.g + (rgb2.g - rgb1.g) * factor)},${Math.round(rgb1.b + (rgb2.b - rgb1.b) * factor)})`;
}

export const PRESET_GRADIENTS: Record<string, string[]> = {
  cavalry:    ["#f2eee7", "#133bfa", "#0c67b2", "#e6b611", "#17b6e6", "#09a4b7", "#f46a06", "#d41619"],
  sunset:     ["#ff5e62", "#ff9966", "#ffcc33", "#ff9966", "#ff5e62"],
  neon:       ["#00f5ff", "#a020f0", "#ff007f", "#00f5ff"],
  aurora:     ["#0575e6", "#00f260", "#0575e6"],
  monochrome: ["#ffffff", "#aaaaaa", "#333333", "#aaaaaa", "#ffffff"],
};

function getGradientColor(colors: string[], ratio: number): string {
  if (colors.length === 0) return "#ffffff";
  if (colors.length === 1) return colors[0];
  const r   = Math.max(0, Math.min(1, ratio));
  const seg = 1 / (colors.length - 1);
  const idx = Math.floor(r / seg);
  const c1  = colors[Math.min(idx, colors.length - 1)];
  const c2  = colors[Math.min(idx + 1, colors.length - 1)];
  return lerpColor(c1, c2, (r - idx * seg) / seg);
}

// Deterministic pseudo-random hash function
function hash(val1: number, val2: number): number {
  const x = Math.sin(val1 * 12.9898 + val2 * 78.233) * 43758.5453123;
  return (x - Math.floor(x)) * 2 - 1;
}

// Cubic easing function
function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

interface Glyph {
  char: string;
  t: number;             // normalized height (0.0 to 1.0)
  initialPhase: number;  // random starting phase (0 to 2pi)
  seed: number;          // random seed for flutter
}

export default function TypeTornadoCanvas({ config, isPaused }: TypeTornadoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef   = useRef<number | null>(null);
  const timeRef   = useRef<number>(0);
  const lastTSRef = useRef<number>(0);
  const dprRef    = useRef<number>(1);
  const lastLogTimeRef = useRef<number>(0);
  // Always-fresh config ref: lets the render loop read the latest config
  // without needing to restart the animation on every slider change.
  const cfgRef = useRef<typeof config>(config);
  cfgRef.current = config; // updated synchronously on every React render

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      dprRef.current = window.devicePixelRatio || 1;
      const dpr = dprRef.current;
      canvas.width  = parent.clientWidth  * dpr;
      canvas.height = parent.clientHeight * dpr;
      canvas.style.width  = `${parent.clientWidth}px`;
      canvas.style.height = `${parent.clientHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // Pre-generate glyph particles as a structured ring × column grid.
  // This produces the diagonal streak pattern seen in Cavalry: each ring sits at a fixed
  // height (t) and each column sits at a fixed angle fraction of 2π. Adjacent rings are
  // offset by a small stagger fraction so the columns don't stack vertically — they skew
  // diagonally, exactly like the reference animation.
  const glyphs = useMemo<Glyph[]>(() => {
    const list: Glyph[] = [];
    const cleanText = config.text || "TYPE TORNADO";
    const textLen = cleanText.length;
    if (textLen === 0) return list;

    const numRings  = Math.max(1, config.rows);
    const numCols   = Math.max(1, config.cols);
    const strands   = config.strands || 0;

    // Column-stagger: each successive ring is rotated by this fraction of a full circle.
    // Using the golden ratio fraction (≈ 0.618) gives the most even diagonal spread.
    const staggerFraction = (config.charSpacing / 100) * (1 / 1.6180339887);

    let particleIndex = 0;
    for (let ring = 0; ring < numRings; ring++) {
      // Normalized height: 0.0 (top) → 1.0 (bottom)
      const t = ring / Math.max(1, numRings - 1);

      for (let col = 0; col < numCols; col++) {
        const char = cleanText[particleIndex % textLen];
        particleIndex++;
        if (char === " ") continue;

        let initialPhase = 0;

        if (strands > 0) {
          // Strand mode: concentrate columns onto N helix strands
          const strandIndex = col % strands;
          const strandBaseAngle = (strandIndex / strands) * Math.PI * 2;
          const spread = hash(ring * 4.5 + col * 6.7, 6.7) * (15 * Math.PI / 180);
          initialPhase = strandBaseAngle + spread;
        } else {
          // Grid mode: column gives the base angle, ring stagger skews it diagonally
          const columnAngle  = (col / numCols) * Math.PI * 2;
          const ringStagger  = ring * staggerFraction * Math.PI * 2;
          initialPhase = columnAngle + ringStagger;
        }

        // Seed for random flutter/wobble
        const seed = Math.abs(hash(ring * 7.9 + col * 3.1, 89.1));

        list.push({ char, t, initialPhase, seed });
      }
    }
    return list;
  }, [config.rows, config.cols, config.text, config.charSpacing, config.strands]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current);
      animRef.current = null;
    }
    lastTSRef.current = 0;

    const render = (ts: number) => {
      // Read latest config every frame — this is what makes all sliders live-reactive
      // without restarting the animation loop.
      const cfg = cfgRef.current;

      if (lastTSRef.current === 0) lastTSRef.current = ts;
      const dt = Math.min((ts - lastTSRef.current) / 1000, 0.05);
      lastTSRef.current = ts;

      if (!isPaused) timeRef.current += dt;
      const time = timeRef.current;

      // ── DIAGNOSTIC LOG (once per second) ────────────────────────────────────
      const nowFloor = Math.floor(time);
      if (nowFloor > lastLogTimeRef.current) {
        lastLogTimeRef.current = nowFloor;
        console.log(
          `[CFG SNAPSHOT] fontSize=${cfg.fontSize} | fontWeight=${cfg.fontWeight} | ` +
          `spinSpeed=${cfg.spinSpeed} | funnelMinRadius=${cfg.funnelMinRadius}
` +
          `  cfgRef.current === cfg? ${cfgRef.current === cfg}`
        );
      }
      // ────────────────────────────────────────────────────────────────────────

      const dpr = dprRef.current;
      const W   = canvas.width  / dpr;
      const H   = canvas.height / dpr;

      ctx.fillStyle = cfg.motionBlur
        ? `rgba(9,9,11,${1 - cfg.blurOpacity})`
        : "#09090b";
      ctx.fillRect(0, 0, W, H);

      interface ProjectedGlyph {
        char: string;
        screenX: number;
        screenY: number;
        zVal: number;
        fontSize: number;
        alpha: number;
        color: string;
        seed: number;
      }

      const projectedList: ProjectedGlyph[] = [];
      const cx = W / 2;
      const cy = H / 2;

      // Configurable 2.5D constants
      const minRadius     = cfg.funnelMinRadius;
      const flareAmount   = cfg.funnelMaxRadius - cfg.funnelMinRadius;
      const bendAmplitude = cfg.waveAmp;

      // Traveling Twist Wave constants (driven by sidebar sliders)
      const SPIN_SPEED      = cfg.spinSpeed;                                // Slow one-way rotation
      const BASE_TWIST      = ((cfg.twistAngle * Math.PI) / 180) * cfg.wraps; // Structural stagger
      const WAVE_AMPLITUDE  = cfg.waveAmp * 0.05;                          // Traveling pocket intensity
      const WAVE_SPEED      = cfg.waveFreq;                                // How fast the twist travels
      const PINCH_INTENSITY = 0.5;                                         // At max twist, radius shrinks by 50%

      // Intro Build-In Easing: Calculate progress over first 2000ms (2.0 seconds)
      const introProgress = Math.min(1.0, (time * 1000) / 2000.0);
      const introEase     = easeOutCubic(introProgress);

      const currentFlare = flareAmount * introEase;
      const currentSpin  = SPIN_SPEED * (1.5 - 0.5 * introEase);
      
      // Fake pitch tilt to look downward into the tornado (squash circle into ellipse)
      // Map depthPerspective from [350, 1500] to a reasonable pitchTilt (e.g. [0.15, 0.6])
      const pitchTilt = (cfg.depthPerspective / 1500) * 0.7;

      const totalHeight = cfg.rows * cfg.verticalSpacing;
      const startY = cy - totalHeight / 2;

      for (const glyph of glyphs) {
        const t = glyph.t;
        const baseY = startY + t * totalHeight;

        // 1. Pure Forward Rotation — NO sine wave on the angle.
        //    Letters only ever move forward. The static BASE_TWIST creates a permanent spiral.
        const angle = (time * currentSpin) + (t * BASE_TWIST) + glyph.initialPhase;

        // 2. Traveling Radial Pinch — the sine wave lives here only (radius, not angle).
        //    The "waist" travels top→bottom independently of the spin.
        const pinchPhase  = (t * Math.PI * 2) - (time * WAVE_SPEED);
        // Math.abs ensures the cylinder only ever pinches inward, never expands outward
        const pinchFactor = 1.0 - (Math.abs(Math.sin(pinchPhase)) * PINCH_INTENSITY);

        // 3. Final radius: asymmetric funnel shape × traveling torsion pinch
        const baseRadius  = minRadius + (Math.pow(t, cfg.funnelExponent) * currentFlare);
        const finalRadius = baseRadius * pinchFactor;

        // 4. Orthographic 3D Space — rawZ and x both use finalRadius
        const rawZ = Math.sin(angle) * finalRadius;

        // Spine drift: scale amplitude proportionally to the local funnel width
        // so the drift at the narrow top (small finalRadius) is tiny, and grows
        // naturally at the wide bottom — eliminating the "guard rail" hard edge.
        const maxRadius = minRadius + currentFlare; // widest possible radius
        const spineScale = maxRadius > 0 ? finalRadius / maxRadius : 0;
        const spineX = Math.sin(pinchPhase) * bendAmplitude * spineScale;
        const x      = cx + spineX + (Math.cos(angle) * finalRadius);

        // 6. Faked Camera Angle Y-Offset
        const y = baseY + (rawZ * pitchTilt);

        // Scale and Opacity calculations:
        // Normalize rawZ to a [-1, 1] range (use finalRadius so depth matches geometry)
        const normZ = finalRadius > 0 ? rawZ / finalRadius : 0;
        const tZ = (normZ + 1) / 2; // 0 (back) to 1 (front)

        // Depth opacity: Back particles (Negative Z) have low opacity, Front (Positive Z) have high opacity, modulated by introEase fade-in
        const alpha = (0.15 + tZ * 0.85) * introEase;

        // Font size: depth-scaled so front particles are bigger, back particles smaller.
        // Multiplier range: 0.5× (back) → 1.3× (front) — tight enough that the
        // fontSize slider produces a clearly visible, proportional change.
        const heightScale = cfg.funnelMinScale + (cfg.funnelMaxScale - cfg.funnelMinScale) * (1 - t);
        const baseSize = cfg.fontSize * heightScale;
        const fontSize = baseSize * (0.5 + tZ * 0.8);
        if (fontSize < 1.0) continue;

        // Screen bounds check
        const margin = fontSize * 2;
        if (x < -margin || x > W + margin || y < -margin || y > H + margin) {
          continue;
        }

        // Color calculations
        const colorRatio = Math.abs((t + time * cfg.colorCycleSpeed) % 1);
        let color = "#ffffff";
        if (cfg.colorMode === "preset-gradient") {
          color = getGradientColor(PRESET_GRADIENTS[cfg.presetGradient] ?? PRESET_GRADIENTS.cavalry, colorRatio);
        } else if (cfg.colorMode === "custom-gradient") {
          color = lerpColor(cfg.customStartColor, cfg.customEndColor, colorRatio);
        } else if (cfg.colorMode === "solid") {
          color = cfg.solidColor;
        } else {
          color = `hsl(${(colorRatio * 360) % 360},90%,65%)`;
        }

        projectedList.push({
          char: glyph.char,
          screenX: x,
          screenY: y,
          zVal: rawZ,
          fontSize,
          alpha,
          color,
          seed: glyph.seed,
        });
      }

      // Depth sort: back to front (ascending zVal, i.e., lowest Z / furthest back drawn first)
      projectedList.sort((a, b) => a.zVal - b.zVal);

      // Log sizing data for debugging once per second
      const nowS = Math.floor(time);
      const shouldLog = nowS > lastLogTimeRef.current && projectedList.length > 0;
      if (shouldLog) {
        lastLogTimeRef.current = nowS;
        // Closest is at the end of the sorted list (highest Z)
        const closest = projectedList[projectedList.length - 1];
        // Furthest is at the beginning of the sorted list (lowest Z)
        const furthest = projectedList[0];
        console.log(
          `[TypeTornado 2.5D] Time: ${time.toFixed(1)}s | ` +
          `Closest Glyph "${closest.char}": z=${closest.zVal.toFixed(1)}, size=${closest.fontSize.toFixed(1)}px, alpha=${closest.alpha.toFixed(2)} | ` +
          `Furthest Glyph "${furthest.char}": z=${furthest.zVal.toFixed(1)}, size=${furthest.fontSize.toFixed(1)}px, alpha=${furthest.alpha.toFixed(2)}`
        );
      }

      // Render all projected glyphs
      let firstDrawn = true;
      for (const item of projectedList) {
        ctx.save();
        ctx.globalAlpha = item.alpha;
        ctx.translate(item.screenX, item.screenY);

        // Subtle orientation flutter wobble: rotation += sin(time*5 + seed) * 2 degrees
        const flutter = Math.sin(time * 5 + item.seed * 10) * (2 * Math.PI / 180);
        ctx.rotate(flutter);

        const fontStr = `${cfg.fontWeight} ${item.fontSize.toFixed(1)}px ${cfg.fontFamily}`;
        ctx.font = fontStr;

        // ── DIAGNOSTIC LOG (first particle per frame, throttled to 1/s) ─────
        if (firstDrawn) {
          firstDrawn = false;
          if (Math.floor(time) > Math.floor(time - dt)) {
            console.log(`[DRAW] ctx.font="${fontStr}" | cfg.fontSize=${cfg.fontSize} | item.fontSize=${item.fontSize.toFixed(1)}`);
          }
        }
        // ─────────────────────────────────────────────────────────────────────

        ctx.fillStyle = item.color;
        ctx.textAlign    = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.char, 0, 0);

        ctx.restore();
      }

      animRef.current = requestAnimationFrame(render);
    };

    animRef.current = requestAnimationFrame(render);
    return () => {
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
    };
  }, [isPaused, glyphs]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-zinc-950">
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
