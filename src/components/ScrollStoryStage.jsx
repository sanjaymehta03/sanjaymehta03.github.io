import React, { useEffect, useRef, useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';

const STAGES = [
  {
    id: 'target',
    range: [0, 0.25],
    step: '01 / TARGET',
    title: 'Receptor Pocket Identification',
    subtitle: 'Mycobacterium tuberculosis AftA & A. baumannii LpxC catalytic cavities',
    metricLabel: 'Library Screened',
    metricTarget: 2539,
    metricSuffix: ' ligands',
  },
  {
    id: 'docking',
    range: [0.25, 0.55],
    step: '02 / DOCKING',
    title: 'SE(3) Ligand Capture',
    subtitle: 'AutoDock Vina + Gnina 3D CNN pose generation into the active site',
    metricLabel: 'Vina Affinity',
    metricTarget: -9.4,
    metricSuffix: ' kcal/mol',
    decimals: 1,
  },
  {
    id: 'md',
    range: [0.55, 0.82],
    step: '03 / GROMACS MD',
    title: 'Explicit-Solvent Trajectory',
    subtitle: '30 ns all-atom molecular dynamics at 310 K confirming pocket stability',
    metricLabel: 'Trajectory',
    metricTarget: 30.0,
    metricSuffix: ' ns',
    decimals: 1,
  },
  {
    id: 'fep',
    range: [0.82, 1.01],
    step: '04 / MM-GBSA',
    title: 'Free Energy & ADMET Lock',
    subtitle: 'Catalytic ASP64/PHE264 H-bond network & pharmacokinetic validation',
    metricLabel: 'ΔG Binding',
    metricTarget: -28.4,
    metricSuffix: ' kcal/mol',
    decimals: 1,
  },
];

function clamp(val, min = 0, max = 1) {
  return Math.max(min, Math.min(max, val));
}

export default function ScrollStoryStage() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const progressRef = useRef(0);
  const [uiState, setUiState] = useState({ progress: 0, stageIdx: 0 });

  // Scroll listener -> updates progressRef continuously + throttled React UI state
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

  // Live Canvas driven directly by progressRef.current (scroll-scrubbed 60fps)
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

    // Receptor pocket ring atoms (fixed 3D coordinates rotated by scroll)
    const POCKET_ATOMS = 28;
    const pocket = Array.from({ length: POCKET_ATOMS }, (_, i) => {
      const a = (i / POCKET_ATOMS) * Math.PI * 2;
      const r = 95 + (i % 3) * 26;
      return {
        x: Math.cos(a) * r,
        y: Math.sin(a) * r * 0.72,
        z: Math.sin(a * 2) * 45,
        r: i % 4 === 0 ? 6.5 : 4,
      };
    });

    // Ligand atoms that travel from outside into the pocket as scroll goes 0 -> 0.6
    const LIGAND_ATOMS = 9;
    const ligand = Array.from({ length: LIGAND_ATOMS }, (_, i) => {
      const a = (i / LIGAND_ATOMS) * Math.PI * 2;
      return {
        ox: Math.cos(a) * 26,
        oy: Math.sin(a) * 26,
        oz: (i % 2 === 0 ? 1 : -1) * 14,
      };
    });

    const render = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      const p = progressRef.current;
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      ctx.clearRect(0, 0, w, h);

      // Ambient glow intensity scales with binding progress
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.55);
      const emeraldAlpha = 0.08 + p * 0.14;
      glow.addColorStop(0, `rgba(16, 185, 129, ${emeraldAlpha})`);
      glow.addColorStop(0.55, isDark ? 'rgba(59, 130, 246, 0.06)' : 'rgba(59, 130, 246, 0.04)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const fov = 440;

      // Scroll-scrubbed rotation & zoom
      const rotY = p * Math.PI * 2.2;
      const rotX = Math.sin(p * Math.PI) * 0.45;
      const zoom = 0.88 + Math.sin(p * Math.PI) * 0.24;

      // Project pocket atoms
      const projPocket = pocket.map((atom) => {
        // Subtle breathing/MD fluctuation when p > 0.55
        const mdAmp = p > 0.5 ? (p - 0.5) * 16 : 0;
        const ax = atom.x + Math.sin(p * 25 + atom.z) * mdAmp;
        const ay = atom.y + Math.cos(p * 25 + atom.x) * mdAmp;
        const az = atom.z;

        // Rotate Y then X
        const x1 = ax * Math.cos(rotY) - az * Math.sin(rotY);
        const z1 = ax * Math.sin(rotY) + az * Math.cos(rotY);
        const y2 = ay * Math.cos(rotX) - z1 * Math.sin(rotX);
        const z2 = ay * Math.sin(rotX) + z1 * Math.cos(rotX);

        const scale = (fov / (fov + z2 + 160)) * zoom;
        return {
          sx: cx + x1 * scale,
          sy: cy + y2 * scale,
          z: z2,
          r: atom.r * scale,
        };
      });

      // Draw pocket mesh bonds
      for (let i = 0; i < projPocket.length; i++) {
        const next = projPocket[(i + 1) % projPocket.length];
        const curr = projPocket[i];
        ctx.beginPath();
        ctx.moveTo(curr.sx, curr.sy);
        ctx.lineTo(next.sx, next.sy);
        ctx.strokeStyle = isDark ? 'rgba(96, 165, 250, 0.32)' : 'rgba(37, 99, 235, 0.26)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Cross-links
        const across = projPocket[(i + 7) % projPocket.length];
        ctx.beginPath();
        ctx.moveTo(curr.sx, curr.sy);
        ctx.lineTo(across.sx, across.sy);
        ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(100, 116, 139, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw pocket nodes
      for (const pt of projPocket) {
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, Math.max(2, pt.r), 0, Math.PI * 2);
        ctx.fillStyle = isDark ? '#60a5fa' : '#2563eb';
        ctx.fill();
      }

      // Ligand approach trajectory: starts far top-right at p=0, docks at center by p=0.55
      const dockT = clamp(p / 0.55, 0, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - dockT, 3);
      const ligCenterX = (1 - eased) * (w * 0.32);
      const ligCenterY = (1 - eased) * (-h * 0.28);
      const ligRot = p * Math.PI * 4;

      const projLigand = ligand.map((atom) => {
        const lx = atom.ox * Math.cos(ligRot) - atom.oz * Math.sin(ligRot) + ligCenterX;
        const ly = atom.oy + ligCenterY;
        const lz = atom.ox * Math.sin(ligRot) + atom.oz * Math.cos(ligRot);
        const scale = (fov / (fov + lz + 140)) * zoom;
        return {
          sx: cx + lx * scale,
          sy: cy + ly * scale,
          r: 5.5 * scale,
        };
      });

      // H-bonds forming between docked ligand and pocket when p > 0.45
      if (p > 0.45) {
        const bondAlpha = clamp((p - 0.45) / 0.2, 0, 0.85);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = -p * 120;
        for (let i = 0; i < 4; i++) {
          const lNode = projLigand[i * 2];
          const pNode = projPocket[i * 7];
          ctx.beginPath();
          ctx.moveTo(lNode.sx, lNode.sy);
          ctx.lineTo(pNode.sx, pNode.sy);
          ctx.strokeStyle = `rgba(16, 185, 129, ${bondAlpha})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Ligand covalent scaffold
      for (let i = 0; i < projLigand.length; i++) {
        const a = projLigand[i];
        const b = projLigand[(i + 1) % projLigand.length];
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      for (const pt of projLigand) {
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, Math.max(2.5, pt.r), 0, Math.PI * 2);
        ctx.fillStyle = '#10b981';
        ctx.shadowColor = 'rgba(16, 185, 129, 0.75)';
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Scroll-scrubbed RMSD waveform along the bottom of the canvas
      const waveY = h - 38;
      const waveWidth = Math.min(w - 48, 420);
      const startX = (w - waveWidth) / 2;
      const activePts = Math.floor(p * 60);

      ctx.beginPath();
      for (let i = 0; i <= activePts; i++) {
        const x = startX + (i / 60) * waveWidth;
        const y = waveY + Math.sin(i * 0.45) * 8 * (i > 25 ? 0.45 : 1);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.stroke();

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

          {/* Left: Scroll-Synchronized Telemetry & Stage Narrative */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2">
              <Badge label="Scroll-Driven Simulation" variant="success" size="sm" />
              <span className="text-xs font-mono text-[var(--app-text-subtle)]">
                {Math.round(uiState.progress * 100)}%
              </span>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono font-bold tracking-widest text-emerald-600 dark:text-emerald-400">
                {currentStage.step}
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[var(--app-text)] transition-all">
                {currentStage.title}
              </h2>
              <p className="text-sm sm:text-base text-[var(--app-text-muted)] leading-relaxed">
                {currentStage.subtitle}
              </p>
            </div>

            {/* Live Scrubbed Metric Card */}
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

            {/* Stage Progress Pills */}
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

          {/* Right: Live Scroll-Scrubbed 3D Docking & MD Canvas */}
          <div className="lg:col-span-7">
            <div className="relative h-[360px] sm:h-[440px] w-full rounded-2xl border border-[var(--app-border)] bg-[var(--app-card-bg)] shadow-xl overflow-hidden">
              <canvas ref={canvasRef} className="w-full h-full block" />
              <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[var(--app-surface)]/80 backdrop-blur-md border border-[var(--app-border)] text-[10px] font-mono text-[var(--app-text-muted)]">
                KEEP SCROLLING TO ANIMATE ↓
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
