import React, { useState } from 'react';
import { Section } from '@astryxdesign/core/Section';
import { Heading } from '@astryxdesign/core/Heading';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { projectsData } from '../data/projectsData';
import { GithubIcon } from './Icons';
import { ProjectVisual } from './ProjectVisuals';
import { Star } from 'lucide-react';

export default function Projects() {
  const [selectedFilter, setSelectedFilter] = useState('All');

  const filters = ['All', 'MD', 'Deep Learning', 'Genomics'];

  const filteredProjects = projectsData.filter((project) => {
    if (selectedFilter === 'All') return true;
    if (selectedFilter === 'MD') {
      return project.tags.some(t => t.includes('MD') || t.includes('OpenMM') || t.includes('FEP') || t.includes('Dynamics'));
    }
    if (selectedFilter === 'Deep Learning') {
      return project.tags.some(t => t.includes('PyTorch') || t.includes('Diffusion') || t.includes('GNN'));
    }
    if (selectedFilter === 'Genomics') {
      return project.tags.some(t => t.includes('CRISPR') || t.includes('Genomics') || t.includes('Bioinformatics'));
    }
    return true;
  });

  return (
    <Section id="projects" variant="transparent" padding={6} className="py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <VStack gap={6}>

          {/* Header & Filter Pills */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <VStack gap={2}>
              <Badge label="Open Source" variant="neutral" size="sm" />
              <Heading level={2} weight="bold">
                Selected Projects
              </Heading>
            </VStack>

            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setSelectedFilter(filter)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    selectedFilter === filter
                      ? 'bg-[var(--app-text)] text-[var(--app-bg)] shadow-sm'
                      : 'bg-[var(--app-surface-subtle)] hover:bg-[var(--app-border)] text-[var(--app-text-muted)] border border-[var(--app-border)]'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Visual-First Projects Grid */}
          <Grid columns={{ minWidth: 300, max: 2 }} gap={5}>
            {filteredProjects.map((project) => (
              <Card
                key={project.id}
                padding={4}
                elevation="none"
                className="border border-[var(--app-border)] bg-[var(--app-card-bg)] hover:-translate-y-1 hover:border-emerald-500 hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
              >
                <VStack gap={4}>
                  {/* Animated Graphic Preview */}
                  <ProjectVisual projectId={project.id} image={project.image} title={project.title} />

                  <div className="flex items-center justify-between gap-2">
                    <Heading level={4} weight="semibold">
                      {project.title}
                    </Heading>
                    {project.stars && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--app-surface-subtle)] text-[var(--app-text)] border border-[var(--app-border)] text-xs font-mono font-medium">
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        {project.stars}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[var(--app-text-muted)] leading-relaxed line-clamp-2">
                    {project.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {project.tags.slice(0, 3).map((tag, i) => (
                      <span
                        key={i}
                        className="text-[11px] px-2 py-0.5 rounded-md border border-[var(--app-border)] bg-[var(--app-tag-bg)] text-[var(--app-tag-text)] font-mono"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </VStack>

                <div className="pt-3 mt-4 border-t border-[var(--app-border)] flex items-center justify-between">
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--app-text)] hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                  >
                    <GithubIcon className="w-4 h-4" />
                    Repository
                  </a>

                  <Button
                    label="Open"
                    variant="ghost"
                    size="sm"
                    href={project.github}
                    target="_blank"
                    rel="noreferrer"
                  />
                </div>
              </Card>
            ))}
          </Grid>

        </VStack>
      </div>
    </Section>
  );
}
