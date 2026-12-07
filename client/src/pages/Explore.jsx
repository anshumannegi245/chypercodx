import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles, ArrowRight, Layers, RefreshCw } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';

const TAG_FILTERS = ['All', 'MERN', 'Auth', 'API', 'Database', 'Microservices'];

export default function Explore() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('All');
  const [toast, setToast] = useState('');

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (selectedTag !== 'All') params.tag = selectedTag;
      const { data } = await api.get('/projects/public', { params });
      setProjects(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load public templates.');
    } finally {
      setLoading(false);
    }
  }, [search, selectedTag]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProjects();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchProjects]);

  const handleOpen = (project) => {
    navigate(`/workspace/${project._id}`);
  };

  const handleFork = async (project) => {
    if (!user) {
      navigate('/auth', { state: { message: 'Sign in to fork templates into your account.' } });
      return;
    }

    try {
      const { data } = await api.post(`/projects/${project._id}/fork`);
      setToast(`Forked "${project.title}" to your Dashboard!`);
      setTimeout(() => navigate(`/workspace/${data._id}`), 700);
    } catch (err) {
      setToast(err.response?.data?.message || 'Failed to fork project.');
      setTimeout(() => setToast(''), 3000);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#09090B]">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-emerald-500/40 bg-[#18181B] px-4 py-2.5 text-sm font-medium text-[#10B981] shadow-xl">
          {toast}
        </div>
      )}

      {/* Hero Section */}
      <section className="border-b border-[#27272A] bg-gradient-to-b from-[#18181B]/60 to-[#09090B]">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-[#10B981]">
              <Sparkles className="h-3.5 w-3.5" />
              Zero-Friction Architecture & Code Hub
            </div>
            <h1 className="mb-4 text-3xl font-bold tracking-tight text-zinc-100 sm:text-5xl">
              Code snippets meet{' '}
              <span className="text-[#10B981]">interactive system flowcharts.</span>
            </h1>
            <p className="mb-8 text-base text-zinc-400 sm:text-lg leading-relaxed">
              Design APIs, auth pipelines, and microservice topologies side-by-side with
              syntax-highlighted code. Explore community blueprints or launch the live canvas
              instantly — no sign-up required.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/workspace')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-5 py-2.5 text-sm font-semibold text-zinc-950 transition-all hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)]"
              >
                Try Demo Canvas
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  document.getElementById('templates-grid')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="inline-flex items-center gap-2 rounded-lg border border-[#27272A] bg-[#18181B] px-5 py-2.5 text-sm font-medium text-zinc-200 transition-colors hover:border-zinc-600 hover:text-white"
              >
                <Layers className="h-4 w-4 text-[#10B981]" />
                Browse Blueprints
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section id="templates-grid" className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search blueprints by title, description, or tag..."
              className="w-full rounded-lg border border-[#27272A] bg-[#18181B] py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-[#10B981]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {TAG_FILTERS.map((tag) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#10B981] text-zinc-950 font-semibold'
                      : 'border border-[#27272A] bg-[#18181B] text-zinc-400 hover:border-zinc-600 hover:text-zinc-200'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid Content */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="h-56 animate-pulse rounded-xl border border-[#27272A] bg-[#18181B]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#27272A] bg-[#18181B] p-10 text-center">
            <p className="mb-3 text-sm text-red-400">{error}</p>
            <button
              type="button"
              onClick={fetchProjects}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#09090B] px-3.5 py-2 text-xs font-medium text-zinc-200 hover:border-[#10B981]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#27272A] bg-[#18181B] p-12 text-center">
            <p className="mb-2 text-base font-medium text-zinc-200">No matching blueprints found</p>
            <p className="mb-5 text-sm text-zinc-500">
              Try clearing your search filter or launch a fresh demo canvas.
            </p>
            <button
              type="button"
              onClick={() => navigate('/workspace')}
              className="rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
            >
              Try Demo Canvas
            </button>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onOpen={handleOpen}
                onFork={handleFork}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
