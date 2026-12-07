import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  GitFork,
  Globe,
  Lock,
  Code2,
  Layers,
  Loader2,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'created' | 'forked' | 'public' | 'private'
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth', { state: { message: 'Please sign in to access your Dashboard.' } });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    const fetchMyProjects = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/projects/my');
        setProjects(data);
      } catch (err) {
        console.error('Failed to fetch user projects:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyProjects();
  }, [user]);

  const handleDelete = async (id) => {
    setDeletingId(id);
    try {
      await api.delete(`/projects/${id}`);
      setProjects((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setDeletingId(null);
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (filter === 'created') return !p.forkedFrom;
    if (filter === 'forked') return Boolean(p.forkedFrom);
    if (filter === 'public') return p.isPublic;
    if (filter === 'private') return !p.isPublic;
    return true;
  });

  if (authLoading || !user) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center bg-[#09090B]">
        <Loader2 className="h-7 w-7 animate-spin text-[#10B981]" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-[#09090B] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-zinc-100">
              {user.username}&apos;s Workspace Dashboard
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Manage your saved code snippets, architecture flowcharts, and forked blueprints.
            </p>
          </div>

          <Link
            to="/workspace"
            className="inline-flex items-center gap-2 rounded-lg bg-[#10B981] px-4 py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            New Workspace
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All Projects' },
            { id: 'created', label: 'Created' },
            { id: 'forked', label: 'Forked' },
            { id: 'public', label: 'Public' },
            { id: 'private', label: 'Private' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                filter === tab.id
                  ? 'bg-[#10B981] text-zinc-950 font-semibold'
                  : 'border border-[#27272A] bg-[#18181B] text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-48 animate-pulse rounded-xl border border-[#27272A] bg-[#18181B]"
              />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-xl border border-[#27272A] bg-[#18181B] p-12 text-center">
            <p className="mb-2 text-base font-medium text-zinc-200">No projects in this view</p>
            <p className="mb-5 text-sm text-zinc-500">
              Create a new snippet + flowchart or fork a public template from Explore.
            </p>
            <div className="flex justify-center gap-3">
              <Link
                to="/workspace"
                className="rounded-lg bg-[#10B981] px-4 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400"
              >
                New Workspace
              </Link>
              <Link
                to="/"
                className="rounded-lg border border-[#27272A] bg-[#09090B] px-4 py-2 text-xs font-medium text-zinc-300 hover:border-zinc-600"
              >
                Explore Templates
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <div
                key={project._id}
                className="flex flex-col justify-between rounded-xl border border-[#27272A] bg-[#18181B] p-5 transition-colors hover:border-emerald-500/40"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-medium text-[#10B981]">
                      <Code2 className="h-3 w-3" />
                      {project.language}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        project.isPublic
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-[#10B981]'
                          : 'border-zinc-700 bg-zinc-800/60 text-zinc-400'
                      }`}
                    >
                      {project.isPublic ? (
                        <Globe className="h-3 w-3" />
                      ) : (
                        <Lock className="h-3 w-3" />
                      )}
                      {project.isPublic ? 'Public' : 'Private'}
                    </span>
                  </div>

                  <h3 className="mb-1 text-base font-semibold text-zinc-100 line-clamp-1">
                    {project.title}
                  </h3>
                  <p className="mb-3 text-xs text-zinc-400 line-clamp-2 min-h-[2rem]">
                    {project.description || 'No description provided.'}
                  </p>

                  {project.forkedFrom && (
                    <div className="mb-3 inline-flex items-center gap-1 text-[11px] text-zinc-400">
                      <GitFork className="h-3 w-3 text-[#10B981]" />
                      Forked from{' '}
                      <span className="text-zinc-200">{project.forkedFrom.title}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between border-t border-[#27272A] pt-3.5">
                  <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                    <Layers className="h-3.5 w-3.5" />
                    {project.flowchart?.nodes?.length || 0} nodes
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/workspace/${project._id}`)}
                      className="flex items-center gap-1 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-[#10B981] hover:text-[#10B981]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(project._id)}
                      disabled={deletingId === project._id}
                      className="flex items-center gap-1 rounded-md border border-red-500/30 bg-red-500/10 px-2.5 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {deletingId === project._id ? '...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
