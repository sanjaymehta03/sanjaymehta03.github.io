import React from 'react';
import { Section } from '@astryxdesign/core/Section';
import { Heading } from '@astryxdesign/core/Heading';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Badge } from '@astryxdesign/core/Badge';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { profileData } from '../data/profileData';
import { Atom, Brain, Dna, Server, ArrowRight } from 'lucide-react';

const categoryIcons = {
  "Molecular Dynamics & Structural Biology": Atom,
  "AI & Cheminformatics": Brain,
  "Genomics & Bio-Pipelines": Dna,
  "HPC & Scientific Computing": Server
};

const pipelineSteps = [
  { step: '01', title: 'Target & Pocket', metric: 'AlphaFold + MSMs', color: 'text-emerald-500' },
  { step: '02', title: 'Generative Design', metric: 'SE(3) Diffusion', color: 'text-blue-500' },
  { step: '03', title: 'FEP Scoring', metric: '60+ µs GPU MD', color: 'text-purple-500' },
  { step: '04', title: 'Wet-Lab Hit', metric: 'Nanomolar SPR', color: 'text-amber-500' },
];

export default function About() {
  return (
    <Section id="about" variant="section" padding={6} className="py-14 border-t border-b border-[var(--app-border)] bg-[var(--app-surface-subtle)]/50 transition-colors duration-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <VStack gap={8}>

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <VStack gap={2}>
              <Badge label="Workflow & Stack" variant="neutral" size="sm" />
              <Heading level={2} weight="bold">
                From Physics to Therapeutics
              </Heading>
            </VStack>
            <p className="text-sm text-[var(--app-text-muted)] max-w-md">
              Senior Computational Researcher at Helix BioTherapeutics • Ph.D., MIT
            </p>
          </div>

          {/* Animated Drug Discovery Pipeline Graphic */}
          <Card padding={5} elevation="none" className="border border-[var(--app-border)] bg-[var(--app-card-bg)] overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
              {pipelineSteps.map((item, idx) => (
                <div key={item.step} className="relative flex items-center gap-3 p-3 rounded-xl bg-[var(--app-surface-subtle)] border border-[var(--app-border)] hover:border-emerald-500 transition-all">
                  <div className={`text-xl font-black font-mono ${item.color}`}>
                    {item.step}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[var(--app-text)] truncate">
                      {item.title}
                    </div>
                    <div className="text-xs font-mono text-[var(--app-text-subtle)] truncate">
                      {item.metric}
                    </div>
                  </div>
                  {idx < pipelineSteps.length - 1 && (
                    <ArrowRight className="hidden lg:block w-4 h-4 text-[var(--app-text-subtle)] shrink-0 animate-pulse" />
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Compact 4-Card Visual Skill Grid */}
          <Grid columns={{ minWidth: 230, max: 4 }} gap={4}>
            {profileData.skills.map((skillGroup, idx) => {
              const IconComponent = categoryIcons[skillGroup.category] || Atom;
              return (
                <Card
                  key={idx}
                  padding={4}
                  elevation="none"
                  className="border border-[var(--app-border)] bg-[var(--app-card-bg)] hover:-translate-y-1 hover:border-emerald-500 transition-all duration-200"
                >
                  <VStack gap={3}>
                    <HStack gap={2} vAlign="center">
                      <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                        <IconComponent className="w-5 h-5" />
                      </div>
                      <Heading level={4} weight="semibold" className="text-sm">
                        {skillGroup.category.split('&')[0].trim()}
                      </Heading>
                    </HStack>
                    <div className="flex flex-wrap gap-1.5">
                      {skillGroup.items.slice(0, 4).map((item, itemIdx) => (
                        <span
                          key={itemIdx}
                          className="text-[11px] px-2 py-0.5 rounded-md border border-[var(--app-border)] bg-[var(--app-tag-bg)] text-[var(--app-tag-text)] font-mono"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </VStack>
                </Card>
              );
            })}
          </Grid>

        </VStack>
      </div>
    </Section>
  );
}
