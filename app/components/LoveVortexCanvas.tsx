"use client";

import React, { useRef, useEffect, useMemo, useState } from "react";

export type VortexPhase = "scatter" | "assemble" | "idle" | "disperse";

export interface LoveVortexConfig {
  text: string;
  shapeType: "text" | "heart" | "star" | "infinity" | "ring";
  particleCount: number;
  
  // Vortex Forces
  swirlStrength: number;       // Spiral curve strength
  vortexSpeed: number;         // Rotation speed of the tornado
  vortexForceMultiplier: number; // General vortex acceleration factor
  vortexRadiusFactor: number;  // Multiplier for vortex radius decay during collapse
  
  // Noise Turbulence
  noiseStrength: number;
  noiseScale: number;
  
  // Spring Attraction
  stiffness: number;
  damping: number;
  
  // Colors & Aesthetic
  colorPalette: "illustration" | "pink" | "cyberpunk" | "sunset" | "gold" | "aurora" | "white";
  particleSize: number;
  motionBlur: number;          // 0 to 1 opacity of clearRect overlay
  particleType: "heart" | "circle";
  
  // Mouse Interaction
  mouseMode: "none" | "repel" | "attract" | "swirl";
  mouseRadius: number;
  mouseStrength: number;

  // Stop motion / Static options
  stopMotion: boolean;
  fixedVortex: boolean;
  spawnOutside: boolean;
  stopOnAssemble: boolean;
}

interface LoveVortexCanvasProps {
  config: LoveVortexConfig;
  isPaused: boolean;
  activePhase: VortexPhase;
  phaseProgress: number; // 0 to 1 progress within manual phase scrub
  onAutoLoopProgress?: (phase: VortexPhase, progress: number) => void;
  isAutoLoop: boolean;
}

// ----------------------------------------------------
// 2D Perlin Noise Implementation (Ken Perlin standard)
// ----------------------------------------------------
class PerlinNoise2D {
  private p: number[] = [];

  constructor() {
    const permutation = Array.from({ length: 256 }, (_, i) => i);
    // Shuffle permutation table deterministically
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(Math.sin(i * 12.9898) * 43758.5453123) & 255;
      const temp = permutation[i];
      permutation[i] = permutation[j];
      permutation[j] = temp;
    }
    this.p = [...permutation, ...permutation];
  }

  private fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  private lerp(t: number, a: number, b: number): number {
    return a + t * (b - a);
  }

  private grad(hash: number, x: number, y: number): number {
    const h = hash & 7;
    const u = h < 4 ? x : y;
    const v = h < 4 ? y : x;
    return ((h & 1) ? -u : u) + ((h & 2) ? -2.0 * v : 2.0 * v);
  }

  public noise(x: number, y: number): number {
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;

    x -= Math.floor(x);
    y -= Math.floor(y);

    const u = this.fade(x);
    const v = this.fade(y);

    const A = this.p[X] + Y;
    const B = this.p[X + 1] + Y;

    return this.lerp(
      v,
      this.lerp(u, this.grad(this.p[A], x, y), this.grad(this.p[B], x - 1, y)),
      this.lerp(u, this.grad(this.p[A + 1], x, y - 1), this.grad(this.p[B + 1], x - 1, y - 1))
    );
  }
}

// ----------------------------------------------------
// Color Palettes Mapping
// ----------------------------------------------------
const PALETTES = {
  illustration: ["#5E0B15", "#9E131E", "#D92534", "#E56A71", "#F0A8B1"],
  pink: ["#ff2a6d", "#ff65a3", "#ff007f", "#e91e63", "#f06292"],
  cyberpunk: ["#00f5ff", "#ff007f", "#a020f0", "#ffff00", "#ff3e96"],
  sunset: ["#ff5e62", "#ff9966", "#ffcc33", "#ff4e50", "#f9d423"],
  gold: ["#ffd700", "#ff8c00", "#e6b611", "#d4af37", "#ffaa00"],
  aurora: ["#0575e6", "#00f260", "#4facfe", "#00f2fe", "#a8efff"],
  white: ["#ffffff", "#f5f5f7", "#e5e5ea", "#d1d1d6", "#aeaeae"],
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  
  targetX: number;
  targetY: number;

  spawnX: number;
  spawnY: number;

  startX: number;
  startY: number;
  arcAmount: number;
  staggerDelay: number;
  isPopIn: boolean;
  popIndex: number;
  
  rotation: number;
  targetRotation: number;
  
  scale: number;
  targetScale: number;
  
  size: number;
  colorIndex: number;
  noiseOffset: number;
  peelThreshold: number;
}

export default function LoveVortexCanvas({
  config,
  isPaused,
  activePhase,
  phaseProgress,
  onAutoLoopProgress,
  isAutoLoop,
}: LoveVortexCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tempCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef<number | null>(null);
  
  // Timing references
  const timeRef = useRef<number>(0);
  const timelineTimeRef = useRef<number>(0);
  const lastTSRef = useRef<number>(0);
  const lastPhysicsTimeRef = useRef<number>(0);
  const dprRef = useRef<number>(1);
  const totalPopCountRef = useRef<number>(0);
  const noiseGenerator = useMemo(() => new PerlinNoise2D(), []);

  // Mouse coordinate tracker
  const mouseRef = useRef<{ x: number; y: number; isPresent: boolean }>({
    x: 0,
    y: 0,
    isPresent: false,
  });

  // Cached Heart Canvas objects to speed up drawing
  const cachedHeartsRef = useRef<HTMLCanvasElement[]>([]);

  // Generate Heart Path helper
  const drawHeartPath = (ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) => {
    ctx.beginPath();
    const topCurveHeight = size * 0.3;
    ctx.moveTo(cx, cy + topCurveHeight - size / 2);
    ctx.bezierCurveTo(
      cx - size / 2,
      cy - topCurveHeight - size / 2,
      cx - size,
      cy + size / 3 - size / 2,
      cx,
      cy + size - size / 2
    );
    ctx.bezierCurveTo(
      cx + size,
      cy + size / 3 - size / 2,
      cx + size / 2,
      cy - topCurveHeight - size / 2,
      cx,
      cy + topCurveHeight - size / 2
    );
    ctx.closePath();
    ctx.fill();
  };

  // Generate Star Path helper
  const drawStarPath = (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spikes: number,
    outerRadius: number,
    innerRadius: number
  ) => {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fill();
  };

  // Re-build cached heart canvas list when colorPalette changes
  useEffect(() => {
    const colors = PALETTES[config.colorPalette] || PALETTES.pink;
    const size = 64; // Size of cache texture

    cachedHeartsRef.current = colors.map((color) => {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d")!;
      
      // Neon styled glows (disabled for flat illustration style)
      if (config.colorPalette !== "illustration") {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }
      ctx.fillStyle = color;
      
      const pad = 8;
      const w = size - pad * 2;
      const h = size - pad * 2;
      const cx = size / 2;
      const cy = size / 2;
      
      ctx.beginPath();
      const topCurveHeight = h * 0.3;
      ctx.moveTo(cx, cy + topCurveHeight - h / 2);
      ctx.bezierCurveTo(
        cx - w / 2,
        cy - topCurveHeight - h / 2,
        cx - w,
        cy + h / 3 - h / 2,
        cx,
        cy + h - h / 2
      );
      ctx.bezierCurveTo(
        cx + w,
        cy + h / 3 - h / 2,
        cx + w / 2,
        cy - topCurveHeight - h / 2,
        cx,
        cy + topCurveHeight - h / 2
      );
      ctx.closePath();
      ctx.fill();
      
      return c;
    });
  }, [config.colorPalette]);

  // Handle Resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      dprRef.current = window.devicePixelRatio || 1;
      const dpr = dprRef.current;
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      canvas.style.width = `${parent.clientWidth}px`;
      canvas.style.height = `${parent.clientHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // Compute Target Points (Stage 2)
  const targetPoints = useMemo(() => {
    if (typeof window === "undefined") return [];

    const tempCanvas = tempCanvasRef.current || document.createElement("canvas");
    tempCanvasRef.current = tempCanvas;
    tempCanvas.width = 900;
    tempCanvas.height = 700;

    const tempCtx = tempCanvas.getContext("2d")!;
    tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
    tempCtx.fillStyle = "#ffffff";

    if (config.shapeType === "text") {
      const cx = tempCanvas.width / 2;
      const cy = tempCanvas.height / 2;
      const txt = (config.text || "LOVE").toUpperCase();

      if (txt.length === 4) {
        // 2x2 Centered Layout for 4-letter words
        tempCtx.font = `900 210px Outfit, Geist, Inter, sans-serif`;
        tempCtx.textAlign = "center";
        tempCtx.textBaseline = "middle";
        tempCtx.fillText(txt[0], cx - 180, cy - 130);
        tempCtx.fillText(txt[1], cx + 180, cy - 130);
        tempCtx.fillText(txt[2], cx - 180, cy + 130);
        tempCtx.fillText(txt[3], cx + 180, cy + 130);
      } else {
        // Single line layout with auto-scaling font size
        const fontSize = Math.max(80, Math.min(260, 1100 / txt.length));
        tempCtx.font = `900 ${fontSize}px Outfit, Geist, Inter, sans-serif`;
        tempCtx.textAlign = "center";
        tempCtx.textBaseline = "middle";
        tempCtx.fillText(txt, cx, cy);
      }
    } else if (config.shapeType === "heart") {
      drawHeartPath(tempCtx, tempCanvas.width / 2, tempCanvas.height / 2, 280);
    } else if (config.shapeType === "star") {
      drawStarPath(tempCtx, tempCanvas.width / 2, tempCanvas.height / 2, 5, 170, 80);
    } else if (config.shapeType === "infinity") {
      tempCtx.beginPath();
      const cx = tempCanvas.width / 2;
      const cy = tempCanvas.height / 2;
      const size = 180;
      for (let t = 0; t < Math.PI * 2; t += 0.05) {
        const scale = 2 / (3 - Math.cos(2 * t));
        const px = cx + scale * Math.cos(t) * size;
        const py = cy + scale * Math.sin(2 * t) * size / 2;
        if (t === 0) tempCtx.moveTo(px, py);
        else tempCtx.lineTo(px, py);
      }
      tempCtx.closePath();
      tempCtx.fill();
    } else if (config.shapeType === "ring") {
      tempCtx.beginPath();
      tempCtx.arc(tempCanvas.width / 2, tempCanvas.height / 2, 140, 0, Math.PI * 2);
      tempCtx.lineWidth = 50;
      tempCtx.strokeStyle = "#ffffff";
      tempCtx.stroke();
    }

    const imgData = tempCtx.getImageData(0, 0, tempCanvas.width, tempCanvas.height);
    const data = imgData.data;

    const isInsideText = (px: number, py: number) => {
      if (px < 0 || px >= tempCanvas.width || py < 0 || py >= tempCanvas.height) return false;
      const idx = (Math.floor(py) * tempCanvas.width + Math.floor(px)) * 4;
      return data[idx + 3] > 128;
    };

    const circles: { x: number; y: number; radius: number; isPopIn: boolean }[] = [];

    // Collision boundaries relative to base config particleSize
    const baseRadius = (config.particleSize / 2) * 1.02; // 2% padding (tightened to allow maximum density)
    
    const baseMinScale = 0.5;
    const baseMaxScale = 1.35;
    
    const fillerMinScale = 0.08; // extremely small min scale for micro-filling empty gaps
    const fillerMaxScale = 0.45; // filler particles are small texture elements

    // Spatial hash grid optimization for ultra-fast collision checks
    const cellSize = baseRadius * 2 * baseMaxScale;
    const gridCols = Math.ceil(tempCanvas.width / cellSize);
    const gridRows = Math.ceil(tempCanvas.height / cellSize);
    const grid: number[][][] = [];
    for (let c = 0; c < gridCols; c++) {
      grid[c] = [];
      for (let r = 0; r < gridRows; r++) {
        grid[c][r] = [];
      }
    }

    const addCircleToGrid = (idx: number, cx: number, cy: number) => {
      const col = Math.floor(cx / cellSize);
      const row = Math.floor(cy / cellSize);
      if (col >= 0 && col < gridCols && row >= 0 && row < gridRows) {
        grid[col][row].push(idx);
      }
    };

    const getNearbyCircleIndices = (cx: number, cy: number) => {
      const centerCol = Math.floor(cx / cellSize);
      const centerRow = Math.floor(cy / cellSize);
      const indices: number[] = [];
      for (let dc = -1; dc <= 1; dc++) {
        for (let dr = -1; dr <= 1; dr++) {
          const col = centerCol + dc;
          const row = centerRow + dr;
          if (col >= 0 && col < gridCols && row >= 0 && row < gridRows) {
            indices.push(...grid[col][row]);
          }
        }
      }
      return indices;
    };

    // Phase 1: Place Base Particles (Large)
    let attempts = 0;
    while (attempts < 30000 && circles.length < 650) {
      attempts++;
      const rx = Math.random() * tempCanvas.width;
      const ry = Math.random() * tempCanvas.height;

      if (isInsideText(rx, ry)) {
        let maxAllowedScale = baseMaxScale;
        let overlap = false;

        const nearbyIndices = getNearbyCircleIndices(rx, ry);
        for (const idx of nearbyIndices) {
          const c = circles[idx];
          const dist = Math.hypot(rx - c.x, ry - c.y);
          const newRadius = maxAllowedScale * baseRadius;
          
          if (dist < (newRadius + c.radius)) {
            // Check if we can shrink it to fit safely
            const availableRadius = dist - c.radius;
            const availableScale = availableRadius / baseRadius;
            
            if (availableScale < baseMinScale) {
              overlap = true; // Cannot shrink enough
              break;
            } else {
              maxAllowedScale = Math.min(maxAllowedScale, availableScale);
            }
          }
        }

        if (!overlap) {
          const radius = maxAllowedScale * baseRadius;
          circles.push({
            x: rx,
            y: ry,
            radius,
            isPopIn: false,
          });
          addCircleToGrid(circles.length - 1, rx, ry);
        }
      }
    }

    // Phase 2: Place Gap-Filler Particles (Small)
    attempts = 0;
    const baseCount = circles.length;
    while (attempts < 90000 && circles.length < baseCount + 2800) {
      attempts++;
      const rx = Math.random() * tempCanvas.width;
      const ry = Math.random() * tempCanvas.height;

      if (isInsideText(rx, ry)) {
        let maxAllowedScale = fillerMaxScale;
        let overlap = false;

        const nearbyIndices = getNearbyCircleIndices(rx, ry);
        for (const idx of nearbyIndices) {
          const c = circles[idx];
          const dist = Math.hypot(rx - c.x, ry - c.y);
          const newRadius = maxAllowedScale * baseRadius;

          if (dist < (newRadius + c.radius)) {
            const availableRadius = dist - c.radius;
            const availableScale = availableRadius / baseRadius;
            
            if (availableScale < fillerMinScale) {
              overlap = true;
              break;
            } else {
              maxAllowedScale = Math.min(maxAllowedScale, availableScale);
            }
          }
        }

        if (!overlap) {
          const radius = maxAllowedScale * baseRadius;
          circles.push({
            x: rx,
            y: ry,
            radius,
            isPopIn: true,
          });
          addCircleToGrid(circles.length - 1, rx, ry);
        }
      }
    }

    if (circles.length === 0) {
      return [{ x: 0, y: 0, radius: baseRadius, isPopIn: false }];
    }

    // Center point cloud
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    for (const pt of circles) {
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
    }

    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    return circles.map((p) => ({
      x: p.x - cx,
      y: p.y - cy,
      radius: p.radius,
      isPopIn: p.isPopIn,
    }));
  }, [config.text, config.shapeType, config.particleSize]);

  // Instantiating/Regenerating particles
  const particles = useMemo<Particle[]>(() => {
    const list: Particle[] = [];
    const targets = targetPoints as { x: number; y: number; radius: number; isPopIn: boolean }[];
    const count = targets.length;

    let popCount = 0;
    for (let i = 0; i < count; i++) {
      if (targets[i].isPopIn) popCount++;
    }
    totalPopCountRef.current = popCount;

    let currentPopIndex = 0;
    const baseCollisionRadius = (config.particleSize / 2) * 1.1;

    for (let i = 0; i < count; i++) {
      const tgt = targets[i];
      
      const spawnAngle = Math.random() * Math.PI * 2;
      const spawnRadius = config.spawnOutside
        ? 1200 + Math.random() * 600
        : 250 + Math.random() * 200;
      
      const spawnX = Math.cos(spawnAngle) * spawnRadius;
      const spawnY = Math.sin(spawnAngle) * spawnRadius;
      
      // Target scale directly matches the packed collision radius ensuring zero overlap!
      const targetScale = tgt.radius / baseCollisionRadius;
      
      const isPopIn = tgt.isPopIn;
      const popIndex = isPopIn ? currentPopIndex++ : -1;

      list.push({
        x: spawnX,
        y: spawnY,
        vx: 0,
        vy: 0,
        
        targetX: tgt.x,
        targetY: tgt.y,
        
        spawnX,
        spawnY,

        startX: spawnX,
        startY: spawnY,
        arcAmount: (Math.random() - 0.5) * 350,
        staggerDelay: Math.random(),
        isPopIn,
        popIndex,
        
        // Random initial rotation
        rotation: Math.random() * Math.PI * 2,
        targetRotation: Math.random() * Math.PI * 2, // Fully randomized resting angle
        
        scale: 0.1,
        targetScale,
        
        size: config.particleSize,
        colorIndex: Math.floor(Math.random() * 5),
        noiseOffset: Math.random() * 1000,
        peelThreshold: Math.random(),
      });
    }
    return list;
  }, [targetPoints, config.particleSize, config.spawnOutside]);

  // Main Loop Effect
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
      if (lastTSRef.current === 0) lastTSRef.current = ts;
      const dt = Math.min((ts - lastTSRef.current) / 1000, 0.05);
      lastTSRef.current = ts;

      // Update simulation time
      if (!isPaused) {
        timeRef.current += dt;
      }
      const t = timeRef.current;

      const dpr = dprRef.current;
      const W = canvas.width / dpr;
      const H = canvas.height / dpr;

      // Canvas clean with custom trailing motion blur
      // Soft peach/cream background for illustration preset, dark zinc for others
      if (config.colorPalette === "illustration") {
        ctx.fillStyle = config.motionBlur > 0.01
          ? `rgba(253, 226, 212, ${1.1 - config.motionBlur})`
          : "#fde2d4";
      } else {
        ctx.fillStyle = `rgba(9, 9, 11, ${1.1 - config.motionBlur})`;
      }
      ctx.fillRect(0, 0, W, H);

      // Determine current Phase weights based on loops or manual scrubbing
      let phase: VortexPhase = activePhase;
      let phaseProgressVal = phaseProgress; // 0 to 1

      if (isAutoLoop) {
        // Auto timing sequence logic (10 seconds total):
        // 0s - 1s: scatter (outside frame)
        // 1s - 3s: assemble (fly straight in from outside to target)
        // 3s - 7s: idle / hold (hold text)
        // 7s - 10s: disperse (fly outwards off-screen)
        const loopDuration = 10;
        
        // Calculate what phase the timeline would be in based on the current timeline progress
        const tempLocalTime = timelineTimeRef.current % loopDuration;
        let tempPhase: VortexPhase = "scatter";
        if (tempLocalTime < 1.0) {
          tempPhase = "scatter";
        } else if (tempLocalTime < 3.0) {
          tempPhase = "assemble";
        } else if (tempLocalTime < 7.0) {
          tempPhase = "idle";
        } else {
          tempPhase = "disperse";
        }

        // Freeze loop time progression when the mouse is hovering over the canvas in the idle phase
        const isHoveringInIdle = tempPhase === "idle" && mouseRef.current.isPresent;
        if (!isPaused && !isHoveringInIdle) {
          timelineTimeRef.current += dt;
        }

        const localTime = timelineTimeRef.current % loopDuration;

        if (localTime < 1.0) {
          phase = "scatter";
          phaseProgressVal = localTime / 1.0;
        } else if (localTime < 3.0) {
          phase = "assemble";
          phaseProgressVal = (localTime - 1.0) / 2.0;
        } else if (localTime < 7.0) {
          phase = "idle";
          phaseProgressVal = (localTime - 3.0) / 4.0;
        } else {
          phase = "disperse";
          phaseProgressVal = (localTime - 7.0) / 3.0;
        }

        // Notify parent for UI sync
        if (onAutoLoopProgress) {
          onAutoLoopProgress(phase, phaseProgressVal);
        }
      }

      // Dynamic scale factor for targets to be fully responsive
      const targetScaleFactor = Math.min(1.3, Math.max(0.6, W * 0.75 / 400));

      const dt60 = dt * 60; // 1.0 at 60 FPS, frame-rate independent speed multiplier

      // Determine if we update physics in this frame (for stop-motion/stop-cut style)
      let shouldUpdatePhysics = true;
      if (config.stopMotion) {
        const interval = 1 / 12; // 12 FPS updates
        if (t - lastPhysicsTimeRef.current >= interval) {
          lastPhysicsTimeRef.current = t;
          shouldUpdatePhysics = true;
        } else {
          shouldUpdatePhysics = false;
        }
      }

      // Calculate global camera zoom scale factor (Phase 2 zoom-out)
      let globalScale = 1.0;
      if (phase === "assemble" && phaseProgressVal >= 0.6) {
        // Zoom out smoothly from 1.0 to 0.78 as Phase 2 completes
        const t_zoom = (phaseProgressVal - 0.6) / 0.4; // 0 to 1 progress
        const easeZoom = t_zoom < 0.5
          ? 2 * t_zoom * t_zoom
          : 1 - Math.pow(-2 * t_zoom + 2, 2) / 2; // power2.inOut
        globalScale = 1.0 - 0.22 * easeZoom; // Zoom down to 0.78
      } else if (phase === "idle") {
        globalScale = 0.78; // hold the zoomed out state
      } else if (phase === "disperse") {
        // Zoom back out to 1.0 during explosion
        const t_zoom = Math.min(1, phaseProgressVal / 0.5);
        const easeZoom = t_zoom < 0.5
          ? 2 * t_zoom * t_zoom
          : 1 - Math.pow(-2 * t_zoom + 2, 2) / 2;
        globalScale = 0.78 + 0.22 * easeZoom;
      }

      // Capture starting position just before assembly begins
      for (const p of particles) {
        if (phase !== "assemble") {
          p.startX = p.x;
          p.startY = p.y;
        }
      }

      // Evaluate particle-specific dynamics
      for (const p of particles) {
        if (shouldUpdatePhysics) {
          if (phase === "scatter") {
            // State 1: Brownian motion/drift in space
            p.vx += (Math.random() - 0.5) * 0.12 * dt60;
            p.vy += (Math.random() - 0.5) * 0.12 * dt60;

            // Cap drifting speed
            const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy) || 1;
            const maxSpeed = 1.4;
            if (speed > maxSpeed) {
              p.vx = (p.vx / speed) * maxSpeed;
              p.vy = (p.vy / speed) * maxSpeed;
            }

            p.x += p.vx * dt60;
            p.y += p.vy * dt60;

            // Pull back to center if drifting too far offscreen
            const distFromCenter = Math.sqrt(p.x * p.x + p.y * p.y) || 1;
            if (distFromCenter > 500) {
              p.vx -= (p.x / distFromCenter) * 0.08 * dt60;
              p.vy -= (p.y / distFromCenter) * 0.08 * dt60;
            }

            // Drift rotation and initial scale
            p.rotation += p.vx * 0.015 * dt60;
            p.scale += (p.targetScale * 0.7 - p.scale) * 0.05 * dt60;
          } else if (phase === "assemble") {
            const targetX = p.targetX * targetScaleFactor;
            const targetY = p.targetY * targetScaleFactor;

            if (!p.isPopIn) {
              // Phase 1: Base Assembly (must complete by 0.6 progress)
              let progress = phaseProgressVal / 0.6;
              progress = Math.max(0, Math.min(1, progress));

              const delay = p.staggerDelay * 0.25; // stagger delay
              let t_base = (progress - delay) / (1.0 - delay);
              t_base = Math.max(0, Math.min(1, t_base));

              // Long smooth cubic ease-out
              const easeOutCubic = (val: number) => 1 - Math.pow(1 - val, 3);
              const easeT = easeOutCubic(t_base);

              const dx = targetX - p.startX;
              const dy = targetY - p.startY;

              // Perpendicular offsets for arced pathing
              const nx = -dy * 0.0015 * p.arcAmount;
              const ny = dx * 0.0015 * p.arcAmount;
              const arcDisp = Math.sin(t_base * Math.PI);

              p.x = p.startX + dx * easeT + nx * arcDisp;
              p.y = p.startY + dy * easeT + ny * arcDisp;

              p.rotation += (p.targetRotation - p.rotation) * 0.08 * dt60;
              p.scale += (p.targetScale - p.scale) * 0.1 * dt60;
            } else {
              // Phase 2: Sequential Pop-In Cascade (starts strictly after 0.6 progress)
              const totalPopCount = totalPopCountRef.current || 1;
              const normIndex = p.popIndex / totalPopCount;

              // Progressive delay based on index (staggers triggers from 0.6 to 0.86)
              const popTrigger = 0.6 + normIndex * 0.26;
              const popDuration = 0.14; // Duration of each pop-in scale-up

              if (phaseProgressVal > popTrigger) {
                let t_pop = (phaseProgressVal - popTrigger) / popDuration;
                t_pop = Math.max(0, Math.min(1, t_pop));

                // Back Out ease for energetic overshoot pop
                const easeOutBack = (x: number) => {
                  const c1 = 1.70158;
                  const c3 = c1 + 1;
                  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
                };
                const popScale = easeOutBack(t_pop) * p.targetScale;

                p.x = targetX;
                p.y = targetY;
                p.rotation = p.targetRotation;
                p.scale = popScale;
              } else {
                // Keep hidden before pop
                p.scale = 0;
                p.x = targetX;
                p.y = targetY;
              }
            }
          } else if (phase === "idle") {
            const targetX = p.targetX * targetScaleFactor;
            const targetY = p.targetY * targetScaleFactor;

            // In idle, we steer back to the target coordinates
            p.x += (targetX - p.x) * 0.08 * dt60;
            p.y += (targetY - p.y) * 0.08 * dt60;
            p.scale = p.targetScale;
            p.rotation = p.targetRotation;

            // Apply interactive mouse force deflection based on sidebar config mode
            if (mouseRef.current.isPresent && config.mouseMode !== "none") {
              // Convert mouse cursor coordinates relative to canvas center, accounting for globalScale zoom
              const mx = (mouseRef.current.x - W / 2) / globalScale;
              const my = (mouseRef.current.y - H / 2) / globalScale;
              
              const dx = p.x - mx;
              const dy = p.y - my;
              const dist = Math.hypot(dx, dy);
              const mouseRadius = config.mouseRadius || 120;
              const mouseStrength = config.mouseStrength || 8;

              if (dist < mouseRadius) {
                const force = (1.0 - dist / mouseRadius) * mouseStrength;
                
                if (config.mouseMode === "repel") {
                  const angle = Math.atan2(dy, dx);
                  p.x += Math.cos(angle) * force * dt60;
                  p.y += Math.sin(angle) * force * dt60;
                } else if (config.mouseMode === "attract") {
                  const angle = Math.atan2(dy, dx);
                  // Push toward mouse (pull force)
                  p.x -= Math.cos(angle) * force * dt60;
                  p.y -= Math.sin(angle) * force * dt60;
                } else if (config.mouseMode === "swirl") {
                  // Perpendicular rotation around mouse
                  const angle = Math.atan2(dy, dx) + Math.PI / 2;
                  p.x += Math.cos(angle) * force * dt60;
                  p.y += Math.sin(angle) * force * dt60;
                }
              }
            }
          } else if (phase === "disperse") {
            // Explode outwards radially from center
            const angle = Math.atan2(p.y, p.x);
            const pushForce = 12;

            p.vx += Math.cos(angle) * pushForce * dt60;
            p.vy += Math.sin(angle) * pushForce * dt60;

            p.vx *= Math.pow(0.94, dt60);
            p.vy *= Math.pow(0.94, dt60);

            p.x += p.vx * dt60;
            p.y += p.vy * dt60;

            // Fade scale out
            p.scale += (0.0 - p.scale) * 0.08 * dt60;
          }
        }

        // Apply Idle Wobble Float (Stage 8)
        // Apply Idle Wobble Float (Stage 8)
        let renderX = W / 2 + p.x * globalScale;
        let renderY = H / 2 + p.y * globalScale;
        let renderRot = p.rotation;

        if (phase === "idle" && !config.stopOnAssemble) {
          const floatY = Math.sin(t * 1.5 + p.noiseOffset) * 2.2;
          const floatRot = Math.sin(t * 0.8 + p.noiseOffset * 2) * 0.05;
          renderY += floatY * globalScale;
          renderRot += floatRot;
        }

        // 3. Render Particle (Canvas Draw)
        ctx.save();
        ctx.translate(renderX, renderY);
        ctx.rotate(renderRot);
        
        // Scale factor maps 64px cache canvas to config particleSize
        const drawScale = (p.scale * p.size * globalScale) / 64;
        ctx.scale(drawScale, drawScale);

        if (config.particleType === "heart" && cachedHeartsRef.current[p.colorIndex]) {
          // Fast cached texture drawing
          ctx.drawImage(cachedHeartsRef.current[p.colorIndex], -32, -32);
        } else {
          // Fallback circle rendering
          const colors = PALETTES[config.colorPalette] || PALETTES.pink;
          ctx.beginPath();
          ctx.arc(0, 0, 32, 0, Math.PI * 2);
          ctx.fillStyle = colors[p.colorIndex];
          ctx.fill();
        }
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
  }, [config, isPaused, particles, activePhase, phaseProgress, isAutoLoop, onAutoLoopProgress]);

  // Track Mouse Move Events
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      isPresent: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current.isPresent = false;
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-zinc-950">
      <canvas
        ref={canvasRef}
        className="block w-full h-full cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      />
    </div>
  );
}
