import React, { useEffect, useRef, useState } from 'react';
import * as $3Dmol from '3dmol';
import { Play, Pause, RotateCcw } from 'lucide-react';

const STRUCTURES = [
  { id: 'aftc', label: 'AftC + NPA029164', url: './structures/aftc-npa029164.pdb', ligResn: 'LIG' },
  { id: 'lpxc', label: 'LpxC (5N8C)', url: './structures/lpxc-5n8c.pdb', ligResn: null },
];

const STYLES = [
  { id: 'cartoon', label: 'Helices & Sheets' },
  { id: 'ballstick', label: 'Ball & Stick' },
  { id: 'pocket', label: 'Binding Pocket' },
  { id: 'surface', label: 'Surface' },
];

export default function MolecularCanvas({ height = 440 }) {
  const containerRef = useRef(null);
  const viewerRef = useRef(null);
  const [selectedStruct, setSelectedStruct] = useState('aftc');
  const [viewStyle, setViewStyle] = useState('cartoon');
  const [isSpinning, setIsSpinning] = useState(true);
  const [loading, setLoading] = useState(true);

  const getBgColor = () => {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? '#16181b' : '#ffffff';
  };

  const applyViewStyle = (viewer, styleId, ligResn) => {
    if (!viewer) return;
    viewer.removeAllSurfaces();
    viewer.setStyle({}, {});

    if (styleId === 'ballstick') {
      viewer.setStyle(
        { hetflag: false },
        {
          stick: { colorscheme: 'Jmol', radius: 0.14 },
          sphere: { colorscheme: 'Jmol', scale: 0.25 },
        }
      );
    } else {
      // Protein cartoon with helices & beta-sheet arrows
      viewer.setStyle(
        { hetflag: false },
        {
          cartoon: {
            color: 'spectrum',
            style: 'ribbon',
            arrows: true,
            opacity: styleId === 'surface' ? 0.65 : 1.0,
          },
        }
      );
    }

    // Ligand ball & stick
    if (ligResn) {
      viewer.setStyle(
        { resn: ligResn },
        {
          stick: { colorscheme: 'greenCarbon', radius: 0.24 },
          sphere: { colorscheme: 'greenCarbon', scale: 0.32 },
        }
      );
    } else {
      viewer.setStyle(
        { hetflag: true },
        {
          stick: { colorscheme: 'cyanCarbon', radius: 0.22 },
          sphere: { scale: 0.35 },
        }
      );
    }

    if (styleId === 'pocket' && ligResn) {
      // Highlight binding residues around ligand
      viewer.addStyle(
        { within: { distance: 5.0, sel: { resn: ligResn } }, hetflag: false },
        { stick: { colorscheme: 'Jmol', radius: 0.14 } }
      );
      viewer.zoomTo({ resn: ligResn }, 400);
      viewer.zoom(0.75);
    } else {
      if (styleId === 'surface') {
        viewer.addSurface($3Dmol.SurfaceType.VDW, {
          opacity: 0.55,
          color: 'white',
        }, { hetflag: false });
      }
      viewer.zoomTo({}, 400);
    }

    viewer.render();
  };

  // Load PDB & initialize 3Dmol WebGL viewer
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let cancelled = false;
    setLoading(true);

    // Clear previous canvas
    el.innerHTML = '';
    const viewer = $3Dmol.createViewer(el, {
      backgroundColor: getBgColor(),
      antialias: true,
    });
    viewerRef.current = viewer;

    const struct = STRUCTURES.find((s) => s.id === selectedStruct) || STRUCTURES[0];

    fetch(struct.url)
      .then((res) => res.text())
      .then((pdbText) => {
        if (cancelled) return;
        viewer.addModel(pdbText, 'pdb', { assignSecondaryStructure: true });
        applyViewStyle(viewer, viewStyle, struct.ligResn);
        viewer.spin(isSpinning ? 'y' : false, 0.35);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    // Sync theme background changes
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
      if (viewerRef.current) {
        viewerRef.current.spin(false);
      }
    };
  }, [selectedStruct]);

  // Update style without reloading PDB
  useEffect(() => {
    const struct = STRUCTURES.find((s) => s.id === selectedStruct) || STRUCTURES[0];
    applyViewStyle(viewerRef.current, viewStyle, struct.ligResn);
  }, [viewStyle]);

  // Update spin state
  useEffect(() => {
    if (viewerRef.current) {
      viewerRef.current.spin(isSpinning ? 'y' : false, 0.35);
    }
  }, [isSpinning]);

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-card-bg)] shadow-xl select-none"
      style={{ height }}
    >
      {/* 3Dmol WebGL Mount */}
      <div ref={containerRef} className="w-full h-full relative" />

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-[var(--app-card-bg)]/80 backdrop-blur-sm z-10">
          <div className="text-xs font-mono text-emerald-500 animate-pulse">
            Loading WebGL PDB Structure...
          </div>
        </div>
      )}

      {/* Top Overlay: Structure Switcher */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20 pointer-events-none">
        <div className="flex items-center gap-1 p-1 rounded-full bg-[var(--app-surface)]/90 backdrop-blur-md border border-[var(--app-border)] shadow-sm pointer-events-auto">
          {STRUCTURES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedStruct(s.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-medium transition-all ${
                selectedStruct === s.id
                  ? 'bg-emerald-600 text-white'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="hidden sm:block px-2.5 py-1 rounded-full bg-[var(--app-surface)]/85 backdrop-blur-md border border-[var(--app-border)] text-[10px] font-mono text-[var(--app-text-muted)]">
          WEBGL 3DMOL • DRAG &amp; SCROLL
        </div>
      </div>

      {/* Bottom Controls: Representation & Spin */}
      <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 z-20 pointer-events-none">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--app-surface)]/90 backdrop-blur-md border border-[var(--app-border)] shadow-sm pointer-events-auto">
          {STYLES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setViewStyle(m.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                viewStyle === m.id
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-[var(--app-text-muted)] hover:text-[var(--app-text)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => {
              const struct = STRUCTURES.find((s) => s.id === selectedStruct) || STRUCTURES[0];
              applyViewStyle(viewerRef.current, viewStyle, struct.ligResn);
            }}
            className="p-1.5 rounded-xl bg-[var(--app-surface)]/90 backdrop-blur-md border border-[var(--app-border)] text-[var(--app-text)] hover:border-emerald-500 transition-colors"
            title="Reset Camera"
            aria-label="Reset Camera"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsSpinning((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--app-surface)]/90 backdrop-blur-md border border-[var(--app-border)] text-xs font-medium text-[var(--app-text)] hover:border-emerald-500 transition-colors"
          >
            {isSpinning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isSpinning ? 'Pause' : 'Spin'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
