import React, { useEffect, useRef, useState } from 'react';
import * as $3Dmol from '3dmol';
import { Badge } from '@astryxdesign/core/Badge';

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
    title: 'NPA029164 Active-Site Pose',
    subtitle: 'Camera zooms into the catalytic cavity highlighting Fusaketide A',
    metricLabel: 'Vina Affinity',
    metricTarget: -8.9,
    metricSuffix: ' kcal/mol',
    decimals: 1,
  },
  {
    id: 'md',
    range: [0.55, 0.82],
    step: '03 / GROMACS MD',
    title: 'Pocket Residue Contacts',
    subtitle: '30 ns explicit-solvent MD revealing PHE166, PHE264 & TYR334 interactions',
    metricLabel: 'Trajectory',
    metricTarget: 30.0,
    metricSuffix: ' ns',
    decimals: 1,
  },
  {
    id: 'fep',
    range: [0.82, 1.01],
    step: '04 / MM-GBSA',
    title: 'Binding Cavity Surface',
    subtitle: 'Hydrophobic burial & H-bond network driving -28.4 kcal/mol free energy',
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
  const viewerMountRef = useRef(null);
  const viewerRef = useRef(null);
  const lastStepRef = useRef(-1);
  const lastScrollRef = useRef(0);
  const [uiState, setUiState] = useState({ progress: 0, stageIdx: 0 });

  const getBgColor = () => {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? '#16181b' : '#ffffff';
  };

  // Initialize 3Dmol viewer for scroll story
  useEffect(() => {
    const el = viewerMountRef.current;
    if (!el) return;

    let cancelled = false;
    el.innerHTML = '';
    const viewer = $3Dmol.createViewer(el, {
      backgroundColor: getBgColor(),
      antialias: true,
    });
    viewerRef.current = viewer;

    fetch('./structures/aftc-npa029164.pdb')
      .then((res) => res.text())
      .then((pdbText) => {
        if (cancelled) return;
        viewer.addModel(pdbText, 'pdb', { assignSecondaryStructure: true });
        viewer.setStyle({ hetflag: false }, { cartoon: { color: 'spectrum', arrows: true } });
        viewer.setStyle(
          { resn: 'LIG' },
          {
            stick: { colorscheme: 'greenCarbon', radius: 0.28 },
            sphere: { colorscheme: 'greenCarbon', scale: 0.35 },
          }
        );
        viewer.zoomTo({}, 0);
        viewer.render();
      });

    const observer = new MutationObserver(() => {
      if (viewerRef.current) {
        viewerRef.current.setBackgroundColor(getBgColor());
        viewerRef.current.render();
      }
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);

  // Drive 3Dmol rotation & stage transitions on scroll
  useEffect(() => {
    let ticking = false;

    const updateScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      const raw = scrollable > 0 ? -rect.top / scrollable : 0;
      const p = clamp(raw, 0, 1);

      let stageIdx = 0;
      for (let i = 0; i < STAGES.length; i++) {
        if (p >= STAGES[i].range[0]) stageIdx = i;
      }

      const viewer = viewerRef.current;
      if (viewer) {
        const deltaP = p - lastScrollRef.current;
        if (Math.abs(deltaP) > 0.0005) {
          viewer.rotate(deltaP * 240, 'y');
          lastScrollRef.current = p;
        }

        // Trigger smooth stage-specific 3Dmol transitions
        if (stageIdx !== lastStepRef.current) {
          lastStepRef.current = stageIdx;
          viewer.removeAllSurfaces();
          viewer.setStyle({ hetflag: false }, { cartoon: { color: 'spectrum', opacity: stageIdx === 3 ? 0.5 : 1.0 } });
          viewer.setStyle(
            { resn: 'LIG' },
            {
              stick: { colorscheme: 'greenCarbon', radius: 0.28 },
              sphere: { colorscheme: 'greenCarbon', scale: 0.35 },
            }
          );

          if (stageIdx === 0) {
            viewer.zoomTo({}, 500);
          } else if (stageIdx === 1) {
            viewer.zoomTo({ resn: 'LIG' }, 600);
          } else if (stageIdx === 2) {
            viewer.addStyle(
              { within: { distance: 5.0, sel: { resn: 'LIG' } }, hetflag: false },
              { stick: { colorscheme: 'Jmol', radius: 0.16 } }
            );
            viewer.zoomTo({ resn: 'LIG' }, 500);
          } else if (stageIdx === 3) {
            viewer.addStyle(
              { within: { distance: 5.0, sel: { resn: 'LIG' } }, hetflag: false },
              { stick: { colorscheme: 'Jmol', radius: 0.16 } }
            );
            viewer.addSurface($3Dmol.SurfaceType.VDW, { opacity: 0.45, color: 'white' }, { hetflag: false });
            viewer.zoomTo({ resn: 'LIG' }, 500);
          }
          viewer.render();
        } else {
          viewer.render();
        }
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

  const currentStage = STAGES[uiState.stageIdx];
  const stageSpan = currentStage.range[1] - currentStage.range[0];
  const localProgress = clamp((uiState.progress - currentStage.range[0]) / stageSpan, 0, 1);
  const animatedMetric = (currentStage.metricTarget * (0.2 + 0.8 * localProgress)).toFixed(
    currentStage.decimals ?? 0
  );

  return (
    <section
      ref={containerRef}
      aria-label="Scroll-Driven 3Dmol Molecular Simulation"
      className="relative h-[230vh] border-t border-b border-[var(--app-border)] bg-[var(--app-bg)]"
    >
      <div className="sticky top-16 h-[calc(100vh-4rem)] flex items-center overflow-hidden">
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">

          {/* Left: Stage Telemetry */}
          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2">
              <Badge label="Live WebGL 3Dmol" variant="success" size="sm" />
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

          {/* Right: Real 3Dmol WebGL Viewer */}
          <div className="lg:col-span-7">
            <div className="relative h-[370px] sm:h-[450px] w-full rounded-2xl border border-[var(--app-border)] bg-[var(--app-card-bg)] shadow-xl overflow-hidden">
              <div ref={viewerMountRef} className="w-full h-full relative" />
              <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[var(--app-surface)]/85 backdrop-blur-md border border-[var(--app-border)] text-[10px] font-mono text-[var(--app-text-muted)] z-10 pointer-events-none">
                SCROLL TO ZOOM &amp; ROTATE ↓
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
