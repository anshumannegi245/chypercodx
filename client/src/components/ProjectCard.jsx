import React from 'react';
import { GitFork, ExternalLink, Code2, Layers } from 'lucide-react';

export default function ProjectCard({ project, onOpen, onFork }) {
  const nodeCount = project.flowchart?.nodes?.length || 0;

  return (
    <div className="group flex flex-col justify-between rounded-xl border border-[#27272A] bg-[#18181B] p-5 transition-all hover:border-emerald-500/40 hover:shadow-[0_0_24px_rgba(16,185,129,0.08)]">
      <div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#10B981]">
              <Code2 className="h-3 w-3" />
              {project.language || 'javascript'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-[#27272A] bg-[#09090B] px-2 py-0.5 text-[11px] text-zinc-400">
              <Layers className="h-3 w-3 text-zinc-500" />
              {nodeCount} nodes
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
            <GitFork className="h-3.5 w-3.5 text-[#10B981]" />
            {project.forkCount || 0}
          </span>
        </div>

        <h3 className="mb-1.5 text-base font-semibold text-zinc-100 group-hover:text-[#10B981] transition-colors line-clamp-1">
          {project.title}
        </h3>
        <p className="mb-4 text-sm text-zinc-400 line-clamp-2 min-h-[2.5rem]">
          {project.description || 'Interactive code snippet paired with system architecture flowchart.'}
        </p>

        {project.tags && project.tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-1.5">
            {project.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[#27272A] bg-[#09090B] px-2.5 py-0.5 text-[11px] text-zinc-300"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-[#27272A] pt-3.5">
        <span className="text-xs text-zinc-500">
          by <span className="text-zinc-300 font-medium">{project.author?.username || 'community'}</span>
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onFork(project)}
            className="flex items-center gap-1 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-emerald-500/50 hover:text-[#10B981]"
          >
            <GitFork className="h-3.5 w-3.5" />
            Fork
          </button>
          <button
            type="button"
            onClick={() => onOpen(project)}
            className="flex items-center gap-1 rounded-md bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-400"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open
          </button>
        </div>
      </div>
    </div>
  );
}
