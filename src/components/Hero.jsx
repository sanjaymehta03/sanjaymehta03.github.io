import React from 'react';
import { Section } from '@astryxdesign/core/Section';
import { Heading } from '@astryxdesign/core/Heading';
import { Button } from '@astryxdesign/core/Button';
import { Badge } from '@astryxdesign/core/Badge';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { Grid } from '@astryxdesign/core/Grid';
import { profileData } from '../data/profileData';
import { GithubIcon, LinkedinIcon, ScholarIcon } from './Icons';
import MolecularCanvas from './MolecularCanvas';

export default function Hero({ onOpenResume }) {
  return (
    <Section id="hero" variant="transparent" padding={0} className="relative pt-8 pb-14 md:pt-14 md:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">

          {/* Left Column: Minimalist Intro */}
          <div className="lg:col-span-5 animate-fade-up">
            <VStack gap={5}>
              <HStack gap={2} wrap="wrap">
                <Badge label="🧬 AI Drug Discovery" variant="success" size="md" />
                <Badge label="San Francisco, CA" variant="neutral" size="md" />
              </HStack>

              <VStack gap={2}>
                <Heading level={1} type="display-1" weight="bold" className="!text-4xl sm:!text-5xl !font-extrabold !tracking-tight">
                  {profileData.name}
                </Heading>
                <p className="text-base sm:text-lg font-medium text-[var(--app-text-muted)]">
                  Computational Biologist &amp; Molecular Dynamics Researcher
                </p>
              </VStack>

              <p className="text-sm sm:text-base text-[var(--app-text-muted)] leading-relaxed">
                Simulating protein-ligand dynamics and training geometric deep learning models to accelerate therapeutic discovery.
              </p>

              <HStack gap={3} wrap="wrap">
                <a
                  href="#projects"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-sm transition-colors"
                >
                  Explore Work
                </a>
                <Button label="View CV" variant="secondary" size="lg" onClick={onOpenResume} />
              </HStack>

              {/* Compact Social Icon Strip */}
              <HStack gap={2} vAlign="center" className="pt-1">
                <a
                  href={profileData.github}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] hover:border-emerald-500 text-[var(--app-text)] transition-all"
                  aria-label="GitHub"
                  title="GitHub"
                >
                  <GithubIcon className="w-4 h-4" />
                </a>
                <a
                  href={profileData.scholar}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] hover:border-blue-500 text-blue-600 dark:text-blue-400 transition-all"
                  aria-label="Google Scholar"
                  title="Google Scholar"
                >
                  <ScholarIcon className="w-4 h-4" />
                </a>
                <a
                  href={profileData.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg border border-[var(--app-border)] bg-[var(--app-surface)] hover:border-blue-600 text-blue-700 dark:text-blue-400 transition-all"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
                  <LinkedinIcon className="w-4 h-4" />
                </a>
              </HStack>
            </VStack>
          </div>

          {/* Right Column: Interactive 3D Molecular Simulation */}
          <div className="lg:col-span-7 animate-fade-up">
            <MolecularCanvas height={400} />
          </div>

        </div>

        {/* Compact Metrics Strip */}
        <div className="mt-10">
          <Grid columns={{ minWidth: 180, max: 4 }} gap={3}>
            {profileData.stats.map((stat, i) => (
              <div
                key={i}
                className="px-4 py-3.5 rounded-xl border border-[var(--app-border)] bg-[var(--app-card-bg)] flex items-center justify-between gap-3 hover:border-emerald-500 transition-colors"
              >
                <span className="text-[11px] font-medium text-[var(--app-text-subtle)] uppercase tracking-wider">
                  {stat.label}
                </span>
                <span className="text-lg sm:text-xl font-bold text-[var(--app-text)] font-mono whitespace-nowrap shrink-0">
                  {stat.value}
                </span>
              </div>
            ))}
          </Grid>
        </div>
      </div>
    </Section>
  );
}
