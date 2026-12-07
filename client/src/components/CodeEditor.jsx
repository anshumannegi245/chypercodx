import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import { Copy, Check, Terminal } from 'lucide-react';

export default function CodeEditor({ code, onChange, language = 'javascript', readOnly = false }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#09090B]">
      <div className="flex items-center justify-between border-b border-[#27272A] bg-[#18181B] px-3 py-2">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Terminal className="h-3.5 w-3.5 text-[#10B981]" />
          <span className="font-mono uppercase tracking-wider text-zinc-300">{language}</span>
          {readOnly && (
            <span className="rounded border border-[#27272A] bg-[#09090B] px-1.5 py-0.5 text-[10px] text-zinc-400">
              Read-only
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-md border border-[#27272A] bg-[#09090B] px-2.5 py-1 text-xs font-medium text-zinc-300 transition-colors hover:border-emerald-500/50 hover:text-[#10B981]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#10B981]" />
              <span className="text-[#10B981]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>

      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language={language}
          value={code}
          theme="vs-dark"
          onChange={(val) => onChange(val ?? '')}
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 13,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 14, bottom: 14 },
            tabSize: 2,
            wordWrap: 'on',
          }}
        />
      </div>
    </div>
  );
}
