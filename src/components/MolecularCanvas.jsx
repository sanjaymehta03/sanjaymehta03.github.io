import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Sparkles } from 'lucide-react';

const MODES = [
  { id: 'md', label: 'MD Trajectory' },
  { id: 'docking', label: 'Ligand Docking' },
  { id: 'helix', label: 'DNA Helix' },
];

export default function MolecularCanvas({ height = 420 }) {
  const canvasRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [simMode, setSimMode] = useState('md');
  const mouseRef = useRef({ x: -9999, y: -9999, active: false });
  const scrollOffsetRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      scrollOffsetRef.current = window.scrollY * 0.0035;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let width = (canvas.width = canvas.offsetWidth * window.devicePixelRatio);
    let ch = (canvas.height = canvas.offsetHeight * window.devicePixelRatio);
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    const logicalW = () => canvas.offsetWidth;
    const logicalH = () => canvas.offsetHeight;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      ch = canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    };
    window.addEventListener('resize', handleResize);

    // Create 3D atoms/nodes
    const COUNT = 54;
    const nodes = Array.from({ length: COUNT }, (_, i) => {
      const angle = (i / COUNT) * Math.PI * 4;
      const radius = 90 + (i % 5) * 28;
      return {
        x: Math.cos(angle) * radius,
        y: (i - COUNT / 2) * 5.5,
        z: Math.sin(angle) * radius,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        vz: (Math.random() - 0.5) * 0.45,
        r: i % 7 === 0 ? 7 : i % 3 === 0 ? 4.5 : 3,
        type: i % 7 === 0 ? 'ligand' : i % 3 === 0 ? 'carbon' : 'atom',
        phase: Math.random() * Math.PI * 2,
      };
    });

    let t = 0;

    const render = () => {
      const w = logicalW();
      const h = logicalH();
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      ctx.clearRect(0, 0, w, h);

      // Subtle radial glow backdrop
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.6);
      if (isDark) {
        grad.addColorStop(0, 'rgba(16, 185, 129, 0.14)');
        grad.addColorStop(0.5, 'rgba(59, 130, 246, 0.06)');
        grad.addColorStop(1, 'rgba(12, 13, 14, 0)');
      } else {
        grad.addColorStop(0, 'rgba(16, 185, 129, 0.12)');
        grad.addColorStop(0.5, 'rgba(59, 130, 246, 0.05)');
        grad.addColorStop(1, 'rgba(250, 250, 249, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (isPlaying) {
        t += 0.016;
      }
      const activeTime = t + scrollOffsetRef.current;

      const cx = w / 2;
      const cy = h / 2;
      const fov = 420;

      // Update positions based on simulation mode
      const projected = nodes.map((n, idx) => {
        let px, py, pz;

        if (simMode === 'helix') {
          const strand = idx % 2 === 0 ? 1 : -1;
          const step = Math.floor(idx / 2) / (COUNT / 2);
          const theta = step * Math.PI * 4 + activeTime * 1.1;
          const spread = Math.min(w * 0.34, 240);
          px = (step - 0.5) * spread * 2;
          py = Math.sin(theta) * 68 * strand;
          pz = Math.cos(theta) * 68 * strand;
        } else if (simMode === 'docking') {
          const isLigand = idx < 12;
          const orbit = activeTime * (isLigand ? 1.3 : 0.35);
          const baseAngle = (idx / COUNT) * Math.PI * 2 + orbit;
          const dist = isLigand ? 38 + Math.sin(activeTime * 2 + idx) * 12 : 120 + (idx % 4) * 22;
          px = Math.cos(baseAngle) * dist;
          py = Math.sin(baseAngle * 1.3 + n.phase) * (isLigand ? 34 : 85);
          pz = Math.sin(baseAngle) * dist;
        } else {
          // MD Trajectory: organic thermal fluctuation + gentle rotation + scroll scrub
          const rot = activeTime * 0.45;
          const ox = n.x + Math.sin(activeTime * 1.6 + n.phase) * 14;
          const oy = n.y + Math.cos(activeTime * 1.4 + n.phase) * 14;
          const oz = n.z + Math.sin(activeTime * 1.2 + n.phase * 1.5) * 14;
          px = ox * Math.cos(rot) - oz * Math.sin(rot);
          py = oy;
          pz = ox * Math.sin(rot) + oz * Math.cos(rot);
        }

        const scale = fov / (fov + pz + 160);
        let sx = cx + px * scale;
        let sy = cy + py * scale;

        // Interactive mouse repulsion
        if (mouseRef.current.active) {
          const dx = sx - mouseRef.current.x;
          const dy = sy - mouseRef.current.y;
          const d = Math.hypot(dx, dy);
          if (d < 110 && d > 0.1) {
            const force = (110 - d) / 110;
            sx += (dx / d) * force * 24;
            sy += (dy / d) * force * 24;
          }
        }

        return { sx, sy, pz, scale, node: n, idx };
      });

      // Sort back-to-front for proper 3D depth
      const sorted = [...projected].sort((a, b) => b.pz - a.pz);

      // Draw covalent / non-covalent bonds
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i];
          const b = projected[j];
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          const maxDist = simMode === 'helix' ? 95 : 88;
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.45;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            if (a.node.type === 'ligand' || b.node.type === 'ligand') {
              ctx.strokeStyle = isDark
                ? `rgba(52, 211, 153, ${alpha})`
                : `rgba(5, 150, 105, ${alpha})`;
              ctx.lineWidth = 1.5;
            } else {
              ctx.strokeStyle = isDark
                ? `rgba(148, 163, 184, ${alpha * 0.7})`
                : `rgba(100, 116, 139, ${alpha * 0.65})`;
              ctx.lineWidth = 1;
            }
            ctx.stroke();
          }
        }
      }

      // Draw atoms
      for (const item of sorted) {
        const { sx, sy, scale, node } = item;
        const radius = Math.max(1.5, node.r * scale * 1.25);

        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);

        if (node.type === 'ligand') {
          ctx.fillStyle = isDark ? '#34d399' : '#059669';
          ctx.shadowColor = isDark ? 'rgba(52, 211, 153, 0.8)' : 'rgba(5, 150, 105, 0.45)';
          ctx.shadowBlur = 12;
        } else if (node.type === 'carbon') {
          ctx.fillStyle = isDark ? '#60a5fa' : '#2563eb';
          ctx.shadowColor = isDark ? 'rgba(96, 165, 250, 0.5)' : 'rgba(37, 99, 235, 0.25)';
          ctx.shadowBlur = 6;
        } else {
          ctx.fillStyle = isDark ? 'rgba(226, 232, 240, 0.75)' : 'rgba(71, 85, 105, 0.65)';
          ctx.shadowBlur = 0;
        }

        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isPlaying, simMode]);

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-card-bg)] shadow-lg"
      style={{ height }}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
      }}
      onMouseLeave={() => {
        mouseRef.current.active = false;
      }}
    >
      <canvas ref={canvasRef} className="w-full h-full block cursor-crosshair" />

      {/* Top-left simulation telemetry pill */}
      <div className="absolute top-3 left-3 flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--app-surface)]/80 backdrop-blur-md border border-[var(--app-border)] text-xs font-mono text-[var(--app-text)]">
        <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
        <span>{isPlaying ? 'LIVE 60 FPS SIMULATION' : 'PAUSED'}</span>
      </div>

      {/* Bottom interactive simulation controls */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--app-surface)]/85 backdrop-blur-md border border-[var(--app-border)]">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSimMode(m.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                simMode === m.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--app-surface)]/85 backdrop-blur-md border border-[var(--app-border)] text-xs font-medium text-[var(--app-text)] hover:border-emerald-500 transition-colors"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{isPlaying ? 'Pause' : 'Play'}</span>
        </button>
      </div>
    </div>
  );
}
