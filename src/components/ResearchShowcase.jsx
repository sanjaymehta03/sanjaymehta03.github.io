import React, { useState } from 'react';
import { Section } from '@astryxdesign/core/Section';
import { Heading } from '@astryxdesign/core/Heading';
import { Badge } from '@astryxdesign/core/Badge';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { TwitterIcon } from './Icons';
import { X, Maximize2, ExternalLink } from 'lucide-react';

const ARTIFACTS = [
  {
    id: 'afta',
    title: 'M. tuberculosis AftA (WT)',
    tag: 'PyMOL 3D • TB Study',
    src: './research/afta-structure.png',
    caption: 'Ray-traced 3D structure of Mycobacterium tuberculosis arabinosyltransferase AftA showing catalytic domain architecture.',
  },
  {
    id: 'aftc',
    title: 'M. tuberculosis AftC Complex',
    tag: 'GROMACS MD • TB Study',
    src: './research/aftc-structure.png',
    caption: 'AftC wild-type structure used for 30 ns explicit-solvent molecular dynamics and MM-GBSA binding analysis.',
  },
  {
    id: 'lpxc',
    title: 'A. baumannii LpxC Docked Pose',
    tag: 'Gnina + Vina • AB Study',
    src: './research/lpxc-docked.png',
    caption: 'Top-ranked lead candidate bound in the LpxC active-site pocket from ZINC20/ChEMBL virtual screening.',
  },
  {
    id: 'murc',
    title: 'A. baumannii MurC Pocket',
    tag: 'Dual-Target • AB Study',
    src: './research/murc-docked.png',
    caption: 'MurC binding mode visualization for dual-target carbapenem-resistant A. baumannii inhibitor discovery.',
  },
  {
    id: 'heatmap',
    title: 'Dual-Target Affinity Heatmap',
    tag: 'HTVS Matrix',
    src: './research/dual-target-heatmap.png',
    caption: 'Cross-target docking affinity distribution across LpxC and MurC screening hits.',
  },
  {
    id: 'cnn',
    title: 'Gnina CNN vs. Vina Rescoring',
    tag: 'Deep Learning',
    src: './research/cnn-vs-vina.png',
    caption: 'Comparison of physics-based AutoDock Vina scores against 3D CNN binding pose affinity predictions.',
  },
  {
    id: 'admet',
    title: 'ADMET Pharmacokinetic Radar',
    tag: 'Drug-Likeness',
    src: './research/admet-radar.png',
    caption: 'Multi-parameter physicochemical and ADMET profile for top lead candidates.',
  },
];

export default function ResearchShowcase() {
  const [selected, setSelected] = useState(null);

  return (
    <Section id="research" variant="section" padding={6} className="py-14 border-t border-[var(--app-border)] bg-[var(--app-surface-subtle)]/40 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <VStack gap={6}>

          {/* Header + X/Twitter Pill */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <VStack gap={2}>
              <Badge label="Visual Lab Notebook" variant="success" size="sm" />
              <Heading level={2} weight="bold">
                BioTech Research Artifacts
              </Heading>
              <p className="text-sm text-[var(--app-text-muted)]">
                3D PyMOL renders, MD trajectories, and ML rescoring figures from TB &amp; CRAB studies.
              </p>
            </VStack>

            <a
              href="https://x.com/sanjaymehta03"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-card-bg)] hover:border-emerald-500 text-xs font-semibold text-[var(--app-text)] transition-all shadow-sm self-start sm:self-auto"
            >
              <TwitterIcon className="w-4 h-4" />
              <span>@sanjaymehta03 on X</span>
              <ExternalLink className="w-3.5 h-3.5 text-[var(--app-text-subtle)]" />
            </a>
          </div>

          {/* Visual Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ARTIFACTS.map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => setSelected(art)}
                className="group relative text-left rounded-2xl border border-[var(--app-border)] bg-[var(--app-card-bg)] overflow-hidden hover:-translate-y-1 hover:border-emerald-500 hover:shadow-xl transition-all duration-200"
              >
                <div className="relative h-52 w-full bg-white dark:bg-neutral-950 overflow-hidden flex items-center justify-center">
                  <img
                    src={art.src}
                    alt={art.title}
                    loading="lazy"
                    className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="p-3.5 border-t border-[var(--app-border)] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[var(--app-text)] truncate">
                      {art.title}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--app-text-subtle)] truncate">
                      {art.tag}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

        </VStack>
      </div>

      {/* Lightbox Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl border border-[var(--app-border)] bg-[var(--app-card-bg)] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--app-border)]">
              <HStack gap={2} vAlign="center">
                <span className="font-semibold text-sm text-[var(--app-text)]">{selected.title}</span>
                <Badge label={selected.tag} variant="neutral" size="sm" />
              </HStack>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-[var(--app-surface-subtle)] text-[var(--app-text-muted)]"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white dark:bg-neutral-950 flex items-center justify-center max-h-[70vh] overflow-hidden p-4">
              <img
                src={selected.src}
                alt={selected.title}
                className="max-h-[64vh] w-auto object-contain rounded-lg"
              />
            </div>
            <div className="px-5 py-3 border-t border-[var(--app-border)] text-xs text-[var(--app-text-muted)]">
              {selected.caption}
            </div>
          </div>
        </div>
      )}
    </Section>
  );
}
