import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Save,
  GitFork,
  Columns2,
  Code2,
  Workflow,
  Globe,
  Lock,
  Loader2,
  X,
  Tag,
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import CodeEditor from '../components/CodeEditor';
import FlowchartCanvas from '../components/FlowchartCanvas';

const DEMO_CODE = `// ChyperCodx Demo: Event-Driven Webhook Processor
import express from 'express';
import crypto from 'crypto';

const router = express.Router();

// Verify HMAC signature before enqueueing job
router.post('/webhooks/stripe', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  if (!sig) return res.status(400).json({ error: 'Missing signature' });

  const event = verifySignature(req.body, sig, process.env.WEBHOOK_SECRET);

  // Push to Redis queue for async worker processing
  await queue.publish('billing.events', {
    id: event.id,
    type: event.type,
    receivedAt: Date.now(),
  });

  return res.status(202).json({ accepted: true });
});

export default router;`;

const DEMO_NODES = [
  {
    id: 'demo-1',
    type: 'archNode',
    position: { x: 40, y: 120 },
    data: { label: 'Client / Webhook Source', category: 'frontend' },
  },
  {
    id: 'demo-2',
    type: 'archNode',
    position: { x: 280, y: 120 },
    data: { label: 'HMAC Signature Guard', category: 'auth' },
  },
  {
    id: 'demo-3',
    type: 'archNode',
    position: { x: 520, y: 50 },
    data: { label: 'POST /webhooks/stripe', category: 'api' },
  },
  {
    id: 'demo-4',
    type: 'archNode',
    position: { x: 520, y: 200 },
    data: { label: 'Redis Event Queue', category: 'database' },
  },
];

const DEMO_EDGES = [
  {
    id: 'e-demo-1-2',
    source: 'demo-1',
    target: 'demo-2',
    animated: true,
    style: { stroke: '#10B981', strokeWidth: 2 },
  },
  {
    id: 'e-demo-2-3',
    source: 'demo-2',
    target: 'demo-3',
    animated: true,
    style: { stroke: '#10B981', strokeWidth: 2 },
  },
  {
    id: 'e-demo-3-4',
    source: 'demo-3',
    target: 'demo-4',
    animated: true,
    style: { stroke: '#10B981', strokeWidth: 2 },
  },
];

const LANGUAGES = ['javascript', 'typescript', 'python', 'json', 'markdown'];

export default function Workspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, login, register } = useAuth();

  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [forking, setForking] = useState(false);
  const [project, setProject] = useState(null);

  const [title, setTitle] = useState('Untitled Architecture Flow');
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(DEMO_CODE);
  const [nodes, setNodes] = useState(DEMO_NODES);
  const [edges, setEdges] = useState(DEMO_EDGES);
  const [tagsInput, setTagsInput] = useState('API, MERN');
  const [isPublic, setIsPublic] = useState(true);

  const [layout, setLayout] = useState('split'); // 'split' | 'code' | 'canvas'
  const [showMeta, setShowMeta] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  // Inline Auth Modal state for zero-friction Save/Fork
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ username: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const showToast = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 3000);
  };

  useEffect(() => {
    if (!id) {
      setProject(null);
      setTitle('Demo Webhook Architecture');
      setDescription('Interactive demo workspace — edit code or drag & connect nodes.');
      setLanguage('javascript');
      setCode(DEMO_CODE);
      setNodes(DEMO_NODES);
      setEdges(DEMO_EDGES);
      setTagsInput('API, MERN');
      setIsPublic(true);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const loadProject = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/projects/${id}`);
        if (cancelled) return;
        setProject(data);
        setTitle(data.title);
        setDescription(data.description || '');
        setLanguage(data.language || 'javascript');
        setCode(data.code || '');
        setNodes(data.flowchart?.nodes || []);
        setEdges(data.flowchart?.edges || []);
        setTagsInput((data.tags || []).join(', '));
        setIsPublic(data.isPublic ?? true);
      } catch (err) {
        if (!cancelled) {
          showToast('error', err.response?.data?.message || 'Failed to load project.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProject();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const isOwner = Boolean(
    user && project?.author && String(project.author._id || project.author) === String(user.id)
  );
  const isViewingOthersProject = Boolean(project && !isOwner);

  const stripNodeCallbacks = (nodeList) =>
    nodeList.map((n) => {
      const { onRename, ...restData } = n.data || {};
      return { ...n, data: restData };
    });

  const handleSave = async () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    setSaving(true);
    try {
      const parsedTags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        title: title.trim() || 'Untitled Architecture Flow',
        description,
        language,
        code,
        flowchart: {
          nodes: stripNodeCallbacks(nodes),
          edges,
        },
        tags: parsedTags,
        isPublic,
      };

      if (project && isOwner) {
        const { data } = await api.put(`/projects/${project._id}`, payload);
        setProject(data);
        showToast('success', 'Workspace saved!');
      } else {
        const { data } = await api.post('/projects', payload);
        setProject(data);
        showToast('success', 'Project created!');
        navigate(`/workspace/${data._id}`, { replace: true });
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleFork = async () => {
    if (!project) return;
    if (!user) {
      setAuthModalOpen(true);
      return;
    }

    setForking(true);
    try {
      const { data } = await api.post(`/projects/${project._id}/fork`);
      showToast('success', 'Forked into your workspace!');
      navigate(`/workspace/${data._id}`);
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to fork project.');
    } finally {
      setForking(false);
    }
  };

  const handleInlineAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        await login(authForm.email, authForm.password);
      } else {
        await register(authForm.username, authForm.email, authForm.password);
      }
      setAuthModalOpen(false);
      showToast('success', 'Signed in! Click Save or Fork to continue.');
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center bg-[#09090B]">
        <Loader2 className="h-7 w-7 animate-spin text-[#10B981]" />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col bg-[#09090B]">
      {/* Toast Notification */}
      {statusMsg.text && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-xl ${
            statusMsg.type === 'error'
              ? 'border-red-500/40 bg-[#18181B] text-red-400'
              : 'border-emerald-500/40 bg-[#18181B] text-[#10B981]'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272A] bg-[#18181B] px-4 py-2.5">
        <div className="flex flex-1 flex-wrap items-center gap-3 min-w-[240px]">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isViewingOthersProject}
            placeholder="Project title..."
            className="w-56 sm:w-72 rounded-md border border-[#27272A] bg-[#09090B] px-3 py-1.5 text-sm font-semibold text-zinc-100 outline-none transition-colors focus:border-[#10B981] disabled:opacity-75"
          />

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            disabled={isViewingOthersProject}
            className="rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 font-mono text-xs text-zinc-200 outline-none focus:border-[#10B981]"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => !isViewingOthersProject && setIsPublic((p) => !p)}
            disabled={isViewingOthersProject}
            className={`flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              isPublic
                ? 'border-emerald-500/30 bg-emerald-500/10 text-[#10B981]'
                : 'border-[#27272A] bg-[#09090B] text-zinc-400'
            }`}
            title="Toggle Public / Private visibility"
          >
            {isPublic ? <Globe className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
            {isPublic ? 'Public' : 'Private'}
          </button>

          <button
            type="button"
            onClick={() => setShowMeta((v) => !v)}
            className="flex items-center gap-1 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-200"
          >
            <Tag className="h-3.5 w-3.5" />
            Tags & Info
          </button>
        </div>

        {/* Layout Switcher & Save/Fork */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-md border border-[#27272A] bg-[#09090B] p-0.5">
            <button
              type="button"
              onClick={() => setLayout('split')}
              className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                layout === 'split'
                  ? 'bg-[#18181B] text-[#10B981]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Columns2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Split View</span>
            </button>
            <button
              type="button"
              onClick={() => setLayout('code')}
              className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                layout === 'code'
                  ? 'bg-[#18181B] text-[#10B981]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Code Only</span>
            </button>
            <button
              type="button"
              onClick={() => setLayout('canvas')}
              className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                layout === 'canvas'
                  ? 'bg-[#18181B] text-[#10B981]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Workflow className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Canvas Only</span>
            </button>
          </div>

          {isViewingOthersProject && (
            <button
              type="button"
              onClick={handleFork}
              disabled={forking}
              className="flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-[#10B981] transition-colors hover:bg-emerald-500/20 disabled:opacity-50"
            >
              <GitFork className="h-3.5 w-3.5" />
              {forking ? 'Forking...' : 'Fork Project'}
            </button>
          )}

          {!isViewingOthersProject && (
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="flex items-center gap-1.5 rounded-md bg-[#10B981] px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              {saving ? 'Saving...' : 'Save'}
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Metadata Bar */}
      {showMeta && (
        <div className="grid gap-3 border-b border-[#27272A] bg-[#18181B]/70 px-4 py-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Description
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isViewingOthersProject}
              placeholder="Short architecture summary..."
              className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-1.5 text-xs text-zinc-200 outline-none focus:border-[#10B981]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              disabled={isViewingOthersProject}
              placeholder="MERN, Auth, API, Microservices"
              className="w-full rounded-md border border-[#27272A] bg-[#09090B] px-3 py-1.5 text-xs text-zinc-200 outline-none focus:border-[#10B981]"
            />
          </div>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row">
        {(layout === 'split' || layout === 'code') && (
          <div
            className={`${
              layout === 'split'
                ? 'h-1/2 lg:h-full lg:w-[45%] border-b lg:border-b-0 lg:border-r border-[#27272A]'
                : 'h-full w-full'
            } min-h-0`}
          >
            <CodeEditor
              code={code}
              onChange={setCode}
              language={language}
              readOnly={isViewingOthersProject}
            />
          </div>
        )}

        {(layout === 'split' || layout === 'canvas') && (
          <div
            className={`${
              layout === 'split' ? 'h-1/2 lg:h-full lg:w-[55%]' : 'h-full w-full'
            } min-h-0`}
          >
            <FlowchartCanvas
              nodes={nodes}
              edges={edges}
              onNodesChangeExternal={setNodes}
              onEdgesChangeExternal={setEdges}
              projectTitle={title}
            />
          </div>
        )}
      </div>

      {/* Zero-Friction Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-[#27272A] bg-[#18181B] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-100">
                {authMode === 'login' ? 'Sign in to save your work' : 'Create a ChyperCodx account'}
              </h2>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="rounded p-1 text-zinc-400 hover:bg-[#27272A] hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mb-4 text-xs text-zinc-400">
              Your current code snippet and flowchart will stay intact in the workspace.
            </p>

            {authError && (
              <div className="mb-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                {authError}
              </div>
            )}

            <form onSubmit={handleInlineAuth} className="space-y-3">
              {authMode === 'register' && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-300">Username</label>
                  <input
                    type="text"
                    required
                    value={authForm.username}
                    onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                    className="w-full rounded-lg border border-[#27272A] bg-[#09090B] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#10B981]"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">Email</label>
                <input
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                  className="w-full rounded-lg border border-[#27272A] bg-[#09090B] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#10B981]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-300">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full rounded-lg border border-[#27272A] bg-[#09090B] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#10B981]"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full rounded-lg bg-[#10B981] py-2 text-sm font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 disabled:opacity-50"
              >
                {authLoading
                  ? 'Please wait...'
                  : authMode === 'login'
                  ? 'Sign In & Continue'
                  : 'Create Account'}
              </button>
            </form>

            <div className="mt-4 text-center text-xs text-zinc-400">
              {authMode === 'login' ? (
                <>
                  Need an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('register');
                      setAuthError('');
                    }}
                    className="font-medium text-[#10B981] hover:underline"
                  >
                    Register
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                    }}
                    className="font-medium text-[#10B981] hover:underline"
                  >
                    Sign In
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
