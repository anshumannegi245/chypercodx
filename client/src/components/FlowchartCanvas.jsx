import React, { useCallback, useRef, useState } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { toPng } from 'html-to-image';
import {
  Monitor,
  Server,
  Database,
  ShieldCheck,
  StickyNote,
  Download,
  Trash2,
} from 'lucide-react';

const CATEGORY_META = {
  frontend: {
    label: 'Frontend',
    icon: Monitor,
    badgeClass: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
  },
  api: {
    label: 'API / Service',
    icon: Server,
    badgeClass: 'text-[#10B981] bg-emerald-500/10 border-emerald-500/30',
  },
  database: {
    label: 'Database',
    icon: Database,
    badgeClass: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  },
  auth: {
    label: 'Auth / Middleware',
    icon: ShieldCheck,
    badgeClass: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  },
  note: {
    label: 'Note',
    icon: StickyNote,
    badgeClass: 'text-zinc-300 bg-zinc-700/30 border-zinc-600/40',
  },
};

function ArchNode({ id, data, selected }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(data.label || '');
  const meta = CATEGORY_META[data.category] || CATEGORY_META.api;
  const Icon = meta.icon;

  const commitEdit = () => {
    setEditing(false);
    const trimmed = draft.trim();
    if (trimmed && data.onRename) {
      data.onRename(id, trimmed);
    } else {
      setDraft(data.label || '');
    }
  };

  return (
    <div
      onDoubleClick={(e) => {
        e.stopPropagation();
        setDraft(data.label || '');
        setEditing(true);
      }}
      className={`min-w-[170px] max-w-[240px] rounded-xl border bg-[#18181B] px-3.5 py-2.5 shadow-lg transition-all ${
        selected
          ? 'border-[#10B981] ring-2 ring-emerald-500/30'
          : 'border-emerald-500/40 hover:border-[#10B981]'
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-[#09090B] !bg-[#10B981]"
      />

      <div className="mb-1.5 flex items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${meta.badgeClass}`}
        >
          <Icon className="h-3 w-3" />
          {meta.label}
        </span>
      </div>

      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitEdit();
            if (e.key === 'Escape') {
              setDraft(data.label || '');
              setEditing(false);
            }
          }}
          className="w-full rounded border border-[#10B981] bg-[#09090B] px-2 py-1 text-xs font-medium text-zinc-100 outline-none"
        />
      ) : (
        <div
          className="cursor-text text-xs font-semibold text-zinc-100 leading-snug break-words"
          title="Double-click to edit label"
        >
          {data.label}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-[#09090B] !bg-[#10B981]"
      />
    </div>
  );
}

const nodeTypes = { archNode: ArchNode };

const PALETTE_ITEMS = [
  { category: 'frontend', label: 'Frontend', defaultText: 'React Client' },
  { category: 'api', label: 'API / Service', defaultText: 'Express API' },
  { category: 'database', label: 'Database', defaultText: 'MongoDB Cluster' },
  { category: 'auth', label: 'Auth / Middleware', defaultText: 'JWT Auth Guard' },
  { category: 'note', label: 'Note', defaultText: 'Architecture Note' },
];

export default function FlowchartCanvas({
  nodes,
  edges,
  onNodesChangeExternal,
  onEdgesChangeExternal,
  projectTitle = 'architecture-flow',
}) {
  const canvasWrapperRef = useRef(null);
  const [exporting, setExporting] = useState(false);

  const handleRenameNode = useCallback(
    (nodeId, newLabel) => {
      onNodesChangeExternal((prevNodes) =>
        prevNodes.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, label: newLabel } } : n
        )
      );
    },
    [onNodesChangeExternal]
  );

  const enrichedNodes = nodes.map((n) => ({
    ...n,
    type: n.type || 'archNode',
    data: {
      ...n.data,
      onRename: handleRenameNode,
    },
  }));

  const onNodesChange = useCallback(
    (changes) => {
      onNodesChangeExternal((nds) => applyNodeChanges(changes, nds));
    },
    [onNodesChangeExternal]
  );

  const onEdgesChange = useCallback(
    (changes) => {
      onEdgesChangeExternal((eds) => applyEdgeChanges(changes, eds));
    },
    [onEdgesChangeExternal]
  );

  const onConnect = useCallback(
    (connection) => {
      onEdgesChangeExternal((eds) =>
        addEdge(
          {
            ...connection,
            animated: true,
            style: { stroke: '#10B981', strokeWidth: 2 },
          },
          eds
        )
      );
    },
    [onEdgesChangeExternal]
  );

  const addNode = (item) => {
    const id = `node-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const offset = (nodes.length % 6) * 28;
    const newNode = {
      id,
      type: 'archNode',
      position: { x: 120 + offset, y: 100 + offset },
      data: {
        label: item.defaultText,
        category: item.category,
      },
    };
    onNodesChangeExternal((prev) => [...prev, newNode]);
  };

  const deleteSelected = () => {
    const selectedNodeIds = new Set(nodes.filter((n) => n.selected).map((n) => n.id));
    onNodesChangeExternal((prev) => prev.filter((n) => !n.selected));
    onEdgesChangeExternal((prev) =>
      prev.filter(
        (e) => !e.selected && !selectedNodeIds.has(e.source) && !selectedNodeIds.has(e.target)
      )
    );
  };

  const handleExportPng = async () => {
    if (!canvasWrapperRef.current) return;
    setExporting(true);
    try {
      const dataUrl = await toPng(canvasWrapperRef.current, {
        backgroundColor: '#09090B',
        pixelRatio: 2,
        filter: (node) => {
          if (
            node?.classList?.contains('react-flow__controls') ||
            node?.classList?.contains('react-flow__minimap')
          ) {
            return false;
          }
          return true;
        },
      });
      const link = document.createElement('a');
      const slug = projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'chypercodx-flow';
      link.download = `${slug}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export PNG failed:', err);
    } finally {
      setExporting(false);
    }
  };

  const hasSelection = nodes.some((n) => n.selected) || edges.some((e) => e.selected);

  return (
    <div className="flex h-full flex-col bg-[#09090B]">
      {/* Node Palette & Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#27272A] bg-[#18181B] px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Add Node:
          </span>
          {PALETTE_ITEMS.map((item) => {
            const Icon = CATEGORY_META[item.category].icon;
            return (
              <button
                key={item.category}
                type="button"
                onClick={() => addNode(item)}
                className="flex items-center gap-1 rounded-md border border-[#27272A] bg-[#09090B] px-2 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-[#10B981] hover:text-[#10B981]"
              >
                <Icon className="h-3.5 w-3.5 text-[#10B981]" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {hasSelection && (
            <button
              type="button"
              onClick={deleteSelected}
              className="flex items-center gap-1 rounded-md border border-red-500/40 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Selected
            </button>
          )}
          <button
            type="button"
            onClick={handleExportPng}
            disabled={exporting}
            className="flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-emerald-500/50 hover:text-[#10B981] disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {exporting ? 'Exporting...' : 'Export PNG'}
          </button>
        </div>
      </div>

      {/* React Flow Canvas */}
      <div ref={canvasWrapperRef} className="relative flex-1 min-h-0">
        <ReactFlow
          nodes={enrichedNodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          deleteKeyCode={['Backspace', 'Delete']}
          fitView
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#27272A" gap={20} size={1.2} />
          <Controls />
          <MiniMap
            nodeColor={() => '#10B981'}
            maskColor="rgba(9, 9, 11, 0.75)"
          />
        </ReactFlow>

        <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#27272A] bg-[#18181B]/90 px-3 py-1 text-[11px] text-zinc-400">
          Double-click node to rename • Drag handles to connect • Backspace to delete
        </div>
      </div>
    </div>
  );
}
