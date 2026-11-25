import React from 'react';

export function ProjectVisual({ projectId }) {
  if (projectId === 'project-1') {
    // OpenMD-Screen: Animated trajectory wave & particle clusters
    return (
      <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[var(--app-border)] bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-blue-500/10 flex items-center justify-center">
        <svg viewBox="0 0 320 120" className="w-full h-full">
          <defs>
            <linearGradient id="mdGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#10b981" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.4" />
            </linearGradient>
          </defs>
          <path
            d="M 10 75 Q 55 25, 100 65 T 190 55 T 280 40 T 315 60"
            fill="none"
            stroke="url(#mdGrad)"
            strokeWidth="3"
            className="animate-dash-flow"
            strokeDasharray="8 4"
          />
          <path
            d="M 10 90 Q 70 110, 130 70 T 240 80 T 315 50"
            fill="none"
            stroke="#3b82f6"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
          <circle cx="100" cy="65" r="6" fill="#10b981" className="animate-pulse" />
          <circle cx="190" cy="55" r="5" fill="#3b82f6" className="animate-float" />
          <circle cx="280" cy="40" r="7" fill="#10b981" className="animate-pulse" />
        </svg>
        <span className="absolute bottom-2 right-2.5 text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--app-surface)]/80 border border-[var(--app-border)] text-[var(--app-text-muted)]">
          GPU MD • 60 µs
        </span>
      </div>
    );
  }

  if (projectId === 'project-2') {
    // DiffEquivariant-Dock: Geometric SE(3) molecular graph
    return (
      <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[var(--app-border)] bg-gradient-to-br from-blue-500/10 via-indigo-500/5 to-purple-500/10 flex items-center justify-center">
        <svg viewBox="0 0 320 120" className="w-full h-full">
          <g className="animate-float" style={{ transformOrigin: '160px 60px' }}>
            <polygon
              points="160,18 205,45 190,95 130,95 115,45"
              fill="rgba(59, 130, 246, 0.1)"
              stroke="#3b82f6"
              strokeWidth="2"
            />
            <line x1="160" y1="18" x2="190" y2="95" stroke="#8b5cf6" strokeOpacity="0.5" strokeWidth="1.5" />
            <line x1="115" y1="45" x2="205" y2="45" stroke="#8b5cf6" strokeOpacity="0.5" strokeWidth="1.5" />
            <circle cx="160" cy="18" r="5" fill="#3b82f6" />
            <circle cx="205" cy="45" r="5" fill="#8b5cf6" />
            <circle cx="190" cy="95" r="5" fill="#10b981" />
            <circle cx="130" cy="95" r="5" fill="#3b82f6" />
            <circle cx="115" cy="45" r="5" fill="#8b5cf6" />
          </g>
        </svg>
        <span className="absolute bottom-2 right-2.5 text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--app-surface)]/80 border border-[var(--app-border)] text-[var(--app-text-muted)]">
          SE(3) Diffusion
        </span>
      </div>
    );
  }

  if (projectId === 'project-3') {
    // CRISPR-OffTargetPredict: Animated DNA strand & cleavage target
    return (
      <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[var(--app-border)] bg-gradient-to-br from-amber-500/10 via-rose-500/5 to-emerald-500/10 flex items-center justify-center">
        <svg viewBox="0 0 320 120" className="w-full h-full">
          {Array.from({ length: 12 }).map((_, i) => {
            const x = 35 + i * 23;
            const offset = Math.sin(i * 0.7) * 24;
            return (
              <g key={i}>
                <line
                  x1={x}
                  y1={60 - offset}
                  x2={x}
                  y2={60 + offset}
                  stroke={i === 6 ? '#f43f5e' : '#10b981'}
                  strokeOpacity={i === 6 ? 0.9 : 0.4}
                  strokeWidth={i === 6 ? 3 : 1.5}
                />
                <circle cx={x} cy={60 - offset} r={i === 6 ? 5 : 3.5} fill={i === 6 ? '#f43f5e' : '#10b981'} />
                <circle cx={x} cy={60 + offset} r={i === 6 ? 5 : 3.5} fill={i === 6 ? '#f43f5e' : '#3b82f6'} />
              </g>
            );
          })}
        </svg>
        <span className="absolute bottom-2 right-2.5 text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--app-surface)]/80 border border-[var(--app-border)] text-[var(--app-text-muted)]">
          Cas9 / Cas12a
        </span>
      </div>
    );
  }

  // Kinase-FEP-Automator: Alchemical thermodynamic cycle
  return (
    <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[var(--app-border)] bg-gradient-to-br from-purple-500/10 via-emerald-500/5 to-cyan-500/10 flex items-center justify-center">
      <svg viewBox="0 0 320 120" className="w-full h-full">
        <rect
          x="75"
          y="25"
          width="170"
          height="70"
          rx="12"
          fill="none"
          stroke="#10b981"
          strokeWidth="2"
          strokeDasharray="6 4"
          className="animate-dash-flow"
        />
        <circle cx="75" cy="25" r="7" fill="#10b981" />
        <circle cx="245" cy="25" r="7" fill="#3b82f6" />
        <circle cx="245" cy="95" r="7" fill="#8b5cf6" />
        <circle cx="75" cy="95" r="7" fill="#10b981" />
        <text x="160" y="65" textAnchor="middle" fill="currentColor" className="text-[11px] font-mono fill-[var(--app-text-muted)]">
          ΔΔG (RBFE)
        </text>
      </svg>
      <span className="absolute bottom-2 right-2.5 text-[10px] font-mono px-2 py-0.5 rounded bg-[var(--app-surface)]/80 border border-[var(--app-border)] text-[var(--app-text-muted)]">
        Alchemical FEP
      </span>
    </div>
  );
}
