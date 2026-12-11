import React from 'react';

export function ProjectVisual({ projectId, image, title }) {
  if (image) {
    return (
      <div className="relative h-40 w-full overflow-hidden rounded-xl border border-[var(--app-border)] bg-white dark:bg-neutral-950 flex items-center justify-center group">
        <img
          src={image}
          alt={title || projectId}
          loading="lazy"
          className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    );
  }

  return (
    <div className="relative h-40 w-full overflow-hidden rounded-xl border border-[var(--app-border)] bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-blue-500/10 flex items-center justify-center">
      <svg viewBox="0 0 320 120" className="w-full h-full">
        <path
          d="M 10 75 Q 55 25, 100 65 T 190 55 T 280 40 T 315 60"
          fill="none"
          stroke="#10b981"
          strokeWidth="3"
          className="animate-dash-flow"
          strokeDasharray="8 4"
        />
        <circle cx="100" cy="65" r="6" fill="#10b981" className="animate-pulse" />
        <circle cx="280" cy="40" r="7" fill="#3b82f6" className="animate-pulse" />
      </svg>
    </div>
  );
}
