import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import molData from '../data/moleculeGeometry.json';

const MODES = [
  { id: 'complex', label: 'Ribbon + Ligand' },
  { id: 'pocket', label: 'Active Site' },
  { id: 'vdw', label: 'Space-Fill' },
];

const CPK_COLORS = {
  C: { light: '#10b981', mid: '#059669', dark: '#064e3b' },
  O: { light: '#fca5a5', mid: '#ef4444', dark: '#7f1d1d' },
  N: { light: '#93c5fd', mid: '#3b82f6', dark: '#1e3a8a' },
  S: { light: '#fde047', mid: '#eab308', dark: '#713f12' },
};

function drawSphere(ctx, x, y, r, palette, alpha = 1) {
  if (r <= 0.5) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const grad = ctx.createRadialGradient(
    x - r * 0.32,
    y - r * 0.32,
    r * 0.08,
    x,
    y,
    r
  );
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.28, palette.light);
  grad.addColorStop(0.75, palette.mid);
  grad.addColorStop(1, palette.dark);

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

export default function MolecularCanvas({ height = 430 }) {
  const canvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [viewMode, setViewMode] = useState('complex');
  const dragRef = useRef({ dragging: false, lastX: 0, lastY: 0, rotY: 0.4, rotX: 0.25 });
  const scrollOffsetRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      scrollOffsetRef.current = window.scrollY * 0.0025;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;

    const resize = () => {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let t = 0;

    const project = (x, y, z, rotY, rotX, cx, cy, fov, zoom) => {
      const x1 = x * Math.cos(rotY) - z * Math.sin(rotY);
      const z1 = x * Math.sin(rotY) + z * Math.cos(rotY);
      const y2 = y * Math.cos(rotX) - z1 * Math.sin(rotX);
      const z2 = y * Math.sin(rotX) + z1 * Math.cos(rotX);
      const scale = (fov / (fov + z2 + 120)) * zoom;
      return { sx: cx + x1 * scale, sy: cy + y2 * scale, z: z2, scale };
    };

    const render = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      ctx.clearRect(0, 0, w, h);

      // Subtle studio vignette
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.65);
      if (isDark) {
        bgGrad.addColorStop(0, 'rgba(16, 185, 129, 0.12)');
        bgGrad.addColorStop(0.55, 'rgba(30, 58, 138, 0.08)');
        bgGrad.addColorStop(1, 'rgba(12, 13, 14, 0)');
      } else {
        bgGrad.addColorStop(0, 'rgba(16, 185, 129, 0.09)');
        bgGrad.addColorStop(0.55, 'rgba(59, 130, 246, 0.05)');
        bgGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      if (isPlaying && !dragRef.current.dragging) {
        t += 0.014;
      }

      const rotY = dragRef.current.rotY + t * 0.35 + scrollOffsetRef.current;
      const rotX = dragRef.current.rotX + Math.sin(t * 0.25) * 0.08;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const fov = 340;
      const zoom = viewMode === 'pocket' ? 14.5 : viewMode === 'vdw' ? 12.0 : 5.4;

      // 1. Collect renderable primitives for z-sorting
      const drawList = [];

      // Protein C-alpha Ribbon (shown in 'complex' and softly in 'pocket')
      if (viewMode !== 'vdw') {
        const bb = molData.backbone;
        const projBB = bb.map((pt, idx) => {
          const vib = isPlaying ? Math.sin(t * 2.2 + idx * 0.4) * 0.14 : 0;
          return project(pt[0] + vib, pt[1] + vib, pt[2], rotY, rotX, cx, cy, fov, zoom);
        });

        for (let i = 0; i < projBB.length - 1; i++) {
          const a = projBB[i];
          const b = projBB[i + 1];
          const zAvg = (a.z + b.z) * 0.5;
          const hue = 155 + (i / projBB.length) * 85; // Emerald -> Cyan -> Blue spectrum
          const depthAlpha = viewMode === 'pocket' ? 0.22 : Math.max(0.18, Math.min(0.92, 1 - (zAvg + 35) / 110));
          drawList.push({
            z: zAvg,
            draw: () => {
              // Outer ribbon shadow/body
              ctx.beginPath();
              ctx.moveTo(a.sx, a.sy);
              ctx.lineTo(b.sx, b.sy);
              ctx.lineCap = 'round';
              ctx.lineWidth = Math.max(2.5, 4.6 * a.scale);
              ctx.strokeStyle = `hsla(${hue}, 72%, ${isDark ? 48 : 42}%, ${depthAlpha})`;
              ctx.stroke();

              // Specular ribbon ridge
              ctx.beginPath();
              ctx.moveTo(a.sx, a.sy);
              ctx.lineTo(b.sx, b.sy);
              ctx.lineWidth = Math.max(1, 1.5 * a.scale);
              ctx.strokeStyle = `hsla(${hue}, 85%, 78%, ${depthAlpha * 0.55})`;
              ctx.stroke();
            },
          });
        }
      }

      // Active-Site Pocket Atoms
      const pocketAlpha = viewMode === 'complex' ? 0.45 : 0.92;
      const pocketPalette = {
        C: { light: '#cbd5e1', mid: '#64748b', dark: '#1e293b' },
        O: CPK_COLORS.O,
        N: CPK_COLORS.N,
        S: CPK_COLORS.S,
      };
      molData.pocket.forEach((pt, idx) => {
        const vib = isPlaying ? Math.sin(t * 3 + idx) * 0.08 : 0;
        const p = project(pt[0] + vib, pt[1], pt[2] + vib, rotY, rotX, cx, cy, fov, zoom);
        const baseR = viewMode === 'vdw' ? 1.45 : 0.55;
        drawList.push({
          z: p.z,
          draw: () => drawSphere(ctx, p.sx, p.sy, baseR * p.scale, pocketPalette[pt[3]] || pocketPalette.C, pocketAlpha),
        });
      });

      // Ligand Atoms & Shaded Bonds (NPA029164)
      const projLig = molData.ligand.map((pt, idx) => {
        const vib = isPlaying ? Math.sin(t * 3.5 + idx * 0.7) * 0.06 : 0;
        return {
          ...project(pt[0] + vib, pt[1] + vib, pt[2], rotY, rotX, cx, cy, fov, zoom),
          el: pt[3],
        };
      });

      molData.ligBonds.forEach(([i, j]) => {
        const a = projLig[i];
        const b = projLig[j];
        if (!a || !b) return;
        const zAvg = (a.z + b.z) * 0.5;
        drawList.push({
          z: zAvg + 0.1,
          draw: () => {
            const grad = ctx.createLinearGradient(a.sx, a.sy, b.sx, b.sy);
            grad.addColorStop(0, isDark ? '#34d399' : '#059669');
            grad.addColorStop(1, isDark ? '#a7f3d0' : '#10b981');
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.lineCap = 'round';
            ctx.lineWidth = Math.max(2, 0.55 * a.scale);
            ctx.strokeStyle = grad;
            ctx.stroke();
          },
        });
      });

      projLig.forEach((atom) => {
        const baseR = viewMode === 'vdw' ? 1.65 : 0.85;
        drawList.push({
          z: atom.z - 0.1,
          draw: () => drawSphere(ctx, atom.sx, atom.sy, baseR * atom.scale, CPK_COLORS[atom.el] || CPK_COLORS.C, 1),
        });
      });

      // Sort back-to-front (higher z = farther away)
      drawList.sort((a, b) => b.z - a.z);
      for (const item of drawList) {
        item.draw();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [isPlaying, viewMode]);

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-card-bg)] shadow-xl select-none"
      style={{ height }}
      onPointerDown={(e) => {
        dragRef.current.dragging = true;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.dragging) return;
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        dragRef.current.rotY += dx * 0.008;
        dragRef.current.rotX += dy * 0.008;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
      }}
      onPointerUp={() => {
        dragRef.current.dragging = false;
      }}
      onPointerLeave={() => {
        dragRef.current.dragging = false;
      }}
    >
      <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />

      {/* Top Telemetry Overlay */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--app-surface)]/85 backdrop-blur-md border border-[var(--app-border)] text-xs font-mono text-[var(--app-text)] shadow-sm">
          <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
          <span>AftC_WT + NPA029164 • 310 K</span>
        </div>
        <div className="hidden sm:block px-2.5 py-1 rounded-full bg-[var(--app-surface)]/80 backdrop-blur-md border border-[var(--app-border)] text-[10px] font-mono text-[var(--app-text-muted)]">
          DRAG TO ORBIT 3D
        </div>
      </div>

      {/* Bottom Interactive Controls */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--app-surface)]/90 backdrop-blur-md border border-[var(--app-border)] shadow-sm">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewMode(m.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                viewMode === m.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              dragRef.current.rotY = 0.4;
              dragRef.current.rotX = 0.25;
            }}
            className="p-1.5 rounded-xl bg-[var(--app-surface)]/90 backdrop-blur-md border border-[var(--app-border)] text-[var(--app-text)] hover:border-emerald-500 transition-colors"
            title="Reset 3D camera"
            aria-label="Reset 3D camera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--app-surface)]/90 backdrop-blur-md border border-[var(--app-border)] text-xs font-medium text-[var(--app-text)] hover:border-emerald-500 transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
