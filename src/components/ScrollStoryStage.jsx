import React, { useEffect, useRef, useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import molData from '../data/moleculeGeometry.json';

const STAGES = [
  {
    id: 'target',
    range: [0, 0.25],
    step: '01 / RECEPTOR',
    title: 'AftC Catalytic Architecture',
    subtitle: 'Full-length AlphaFold2 structure of M. tuberculosis arabinosyltransferase AftC',
    metricLabel: 'Library Screened',
    metricTarget: 2539,
    metricSuffix: ' ligands',
  },
  {
    id: 'docking',
    range: [0.25, 0.55],
    step: '02 / DOCKING',
    title: 'NPA029164 Pocket Capture',
    subtitle: 'Fusaketide A approaches and locks into the hydrophobic catalytic cavity',
    metricLabel: 'Vina Affinity',
    metricTarget: -8.9,
    metricSuffix: ' kcal/mol',
    decimals: 1,
  },
  {
    id: 'md',
    range: [0.55, 0.82],
    step: '03 / GROMACS MD',
    title: '310 K Explicit-Solvent Ensemble',
    subtitle: '30 ns production dynamics confirming sub-angstrom ligand pose stability',
    metricLabel: 'Trajectory',
    metricTarget: 30.0,
    metricSuffix: ' ns',
    decimals: 1,
  },
  {
    id: 'fep',
    range: [0.82, 1.01],
    step: '04 / MM-GBSA',
    title: 'ASP64 & PHE264 H-Bond Lock',
    subtitle: 'Persistent polar & aromatic contacts driving -28.4 kcal/mol binding free energy',
    metricLabel: 'ΔG Binding',
    metricTarget: -28.4,
    metricSuffix: ' kcal/mol',
    decimals: 1,
  },
];

const CPK_COLORS = {
  C: { light: '#6ee7b7', mid: '#10b981', dark: '#064e3b' },
  O: { light: '#fca5a5', mid: '#ef4444', dark: '#7f1d1d' },
  N: { light: '#93c5fd', mid: '#3b82f6', dark: '#1e3a8a' },
  S: { light: '#fde047', mid: '#eab308', dark: '#713f12' },
};

function clamp(val, min = 0, max = 1) {
  return Math.max(min, Math.min(max, val));
}

function drawSphere(ctx, x, y, r, palette, alpha = 1) {
  if (r <= 0.5) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const grad = ctx.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.08, x, y, r);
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

export default function ScrollStoryStage() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const progressRef = useRef(0);
  const [uiState, setUiState] = useState({ progress: 0, stageIdx: 0 });

  useEffect(() => {
    let ticking = false;
    const updateScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      const raw = scrollable > 0 ? -rect.top / scrollable : 0;
      const p = clamp(raw, 0, 1);
      progressRef.current = p;

      let stageIdx = 0;
      for (let i = 0; i < STAGES.length; i++) {
        if (p >= STAGES[i].range[0]) stageIdx = i;
      }
      setUiState({ progress: p, stageIdx });
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(updateScroll);
        ticking = true;
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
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
      const p = progressRef.current;
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      ctx.clearRect(0, 0, w, h);

      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.6);
      bgGrad.addColorStop(0, `rgba(16, 185, 129, ${0.07 + p * 0.12})`);
      bgGrad.addColorStop(0.6, isDark ? 'rgba(30, 58, 138, 0.08)' : 'rgba(59, 130, 246, 0.04)');
      bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const fov = 340;
      const rotY = 0.2 + p * Math.PI * 1.6;
      const rotX = 0.25 + Math.sin(p * Math.PI) * 0.35;
      // Camera zooms smoothly from full protein (4.8) into active site (13.5)
      const zoom = 4.8 + clamp(p / 0.65, 0, 1) * 8.5;

      const drawList = [];

      // 1. Protein Ribbon
      const bb = molData.backbone;
      const mdAmp = p > 0.55 ? (p - 0.55) * 0.45 : 0;
      const projBB = bb.map((pt, idx) => {
        const vib = Math.sin(p * 30 + idx * 0.6) * mdAmp;
        return project(pt[0] + vib, pt[1] + vib, pt[2], rotY, rotX, cx, cy, fov, zoom);
      });

      for (let i = 0; i < projBB.length - 1; i++) {
        const a = projBB[i];
        const b = projBB[i + 1];
        const zAvg = (a.z + b.z) * 0.5;
        const hue = 155 + (i / projBB.length) * 85;
        const alpha = Math.max(0.14, Math.min(0.85, (1 - p * 0.45) * (1 - (zAvg + 35) / 115)));
        drawList.push({
          z: zAvg,
          draw: () => {
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.lineCap = 'round';
            ctx.lineWidth = Math.max(2, 4.2 * a.scale);
            ctx.strokeStyle = `hsla(${hue}, 70%, ${isDark ? 48 : 42}%, ${alpha})`;
            ctx.stroke();
          },
        });
      }

      // 2. Pocket sidechain spheres fade in as camera zooms
      const pocketAlpha = clamp((p - 0.15) / 0.35, 0.15, 0.85);
      const pocketPalette = {
        C: { light: '#cbd5e1', mid: '#64748b', dark: '#1e293b' },
        O: CPK_COLORS.O,
        N: CPK_COLORS.N,
        S: CPK_COLORS.S,
      };
      molData.pocket.forEach((pt, idx) => {
        const vib = Math.sin(p * 35 + idx) * mdAmp * 0.5;
        const proj = project(pt[0] + vib, pt[1], pt[2] + vib, rotY, rotX, cx, cy, fov, zoom);
        drawList.push({
          z: proj.z,
          draw: () => drawSphere(ctx, proj.sx, proj.sy, 0.52 * proj.scale, pocketPalette[pt[3]] || pocketPalette.C, pocketAlpha),
        });
      });

      // 3. Ligand (NPA029164) glides from unbound offset into pocket [0,0,0] over p = 0 -> 0.55
      const dockT = clamp(p / 0.55, 0, 1);
      const eased = 1 - Math.pow(1 - dockT, 3);
      const offsetX = (1 - eased) * 18;
      const offsetY = (1 - eased) * -14;
      const offsetZ = (1 - eased) * 12;

      const projLig = molData.ligand.map((pt, idx) => {
        const vib = Math.sin(p * 40 + idx) * mdAmp * 0.4;
        return {
          ...project(pt[0] + offsetX + vib, pt[1] + offsetY + vib, pt[2] + offsetZ, rotY, rotX, cx, cy, fov, zoom),
          el: pt[3],
        };
      });

      // Ligand shaded covalent bonds
      molData.ligBonds.forEach(([i, j]) => {
        const a = projLig[i];
        const b = projLig[j];
        if (!a || !b) return;
        drawList.push({
          z: (a.z + b.z) * 0.5 + 0.1,
          draw: () => {
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.lineCap = 'round';
            ctx.lineWidth = Math.max(2, 0.55 * a.scale);
            ctx.strokeStyle = isDark ? '#34d399' : '#059669';
            ctx.stroke();
          },
        });
      });

      // Ligand 3D CPK spheres
      projLig.forEach((atom) => {
        drawList.push({
          z: atom.z - 0.1,
          draw: () => drawSphere(ctx, atom.sx, atom.sy, 0.85 * atom.scale, CPK_COLORS[atom.el] || CPK_COLORS.C, 1),
        });
      });

      drawList.sort((a, b) => b.z - a.z);
      for (const item of drawList) item.draw();

      // 4. H-bond lock indicators when p > 0.72
      if (p > 0.72) {
        const hbAlpha = clamp((p - 0.72) / 0.2, 0, 0.9);
        ctx.save();
        ctx.globalAlpha = hbAlpha;
        ctx.fillStyle = isDark ? '#6ee7b7' : '#047857';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText('PHE264 • 90.9% H-bond', 16, h - 42);
        ctx.fillText('TYR334 • 86.2% H-bond', 16, h - 24);
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const currentStage = STAGES[uiState.stageIdx];
  const stageSpan = currentStage.range[1] - currentStage.range[0];
  const localProgress = clamp((uiState.progress - currentStage.range[0]) / stageSpan, 0, 1);
  const animatedMetric = (currentStage.metricTarget * (0.2 + 0.8 * localProgress)).toFixed(
    currentStage.decimals ?? 0
  );

  return (
    <section
      ref={containerRef}
      aria-label="Interactive Scroll-Driven Molecular Simulation"
      className="relative h-[230vh] border-t border-b border-[var(--app-border)] bg-[var(--app-bg)]"
    >
      <div className="sticky top-16 h-[calc(100vh-4rem)] flex items-center overflow-hidden">
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">

          {/* Left: Stage Telemetry */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2">
              <Badge label="Scroll-Driven 3D PDB" variant="success" size="sm" />
              <span className="text-xs font-mono text-[var(--app-text-subtle)]">
                {Math.round(uiState.progress * 100)}%
              </span>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono font-bold tracking-widest text-emerald-600 dark:text-emerald-400">
                {currentStage.step}
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--app-text)]">
                {currentStage.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--app-text-muted)] leading-relaxed">
                {currentStage.subtitle}
              </p>
            </div>

            <div className="p-4 rounded-2xl border border-[var(--app-border)] bg-[var(--app-card-bg)] flex items-center justify-between shadow-sm">
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--app-text-subtle)]">
                {currentStage.metricLabel}
              </span>
              <span className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
                {animatedMetric}
                <span className="text-xs font-normal text-[var(--app-text-muted)]">
                  {currentStage.metricSuffix}
                </span>
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1">
              {STAGES.map((s, idx) => (
                <div key={s.id} className="space-y-1">
                  <div className="h-1.5 rounded-full bg-[var(--app-border)] overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-100"
                      style={{
                        width:
                          idx < uiState.stageIdx
                            ? '100%'
                            : idx === uiState.stageIdx
                            ? `${Math.round(localProgress * 100)}%`
                            : '0%',
                      }}
                    />
                  </div>
                  <div
                    className={`text-[10px] font-mono truncate ${
                      idx === uiState.stageIdx
                        ? 'text-[var(--app-text)] font-bold'
                        : 'text-[var(--app-text-subtle)]'
                    }`}
                  >
                    {s.step.split('/')[1].trim()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Live 3D Shaded Protein-Ligand Simulation */}
          <div className="lg:col-span-7">
            <div className="relative h-[370px] sm:h-[450px] w-full rounded-2xl border border-[var(--app-border)] bg-[var(--app-card-bg)] shadow-xl overflow-hidden">
              <canvas ref={canvasRef} className="w-full h-full block" />
              <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[var(--app-surface)]/85 backdrop-blur-md border border-[var(--app-border)] text-[10px] font-mono text-[var(--app-text-muted)]">
                SCROLL TO DOCK &amp; SIMULATE ↓
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
