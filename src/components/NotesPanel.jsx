import React, { useState } from 'react';
import { Bold, Italic, Heading2, List, Download, Eraser, Eye, Edit3 } from 'lucide-react';

function renderMarkdown(md) {
  const escaped = md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return escaped
    .split('\n')
    .map((line) => {
      if (line.startsWith('## ')) return `<h4 class="font-semibold text-sm mt-2 mb-1">${line.slice(3)}</h4>`;
      if (line.startsWith('# ')) return `<h3 class="font-semibold text-base mt-2 mb-1">${line.slice(2)}</h3>`;
      if (line.startsWith('- [x] ')) return `<div class="flex gap-1.5 items-center opacity-60 line-through">✓ ${line.slice(6)}</div>`;
      if (line.startsWith('- [ ] ')) return `<div class="flex gap-1.5 items-center">○ ${line.slice(6)}</div>`;
      if (line.startsWith('- ')) return `<div class="pl-2">• ${line.slice(2)}</div>`;
      const formatted = line
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/`(.+?)`/g, '<code class="px-1 rounded bg-white/10 font-mono text-[11px]">$1</code>');
      return formatted || '<div class="h-2"></div>';
    })
    .join('');
}

export default function NotesPanel({ notes, setNotes, isLightTheme }) {
  const [preview, setPreview] = useState(false);

  const insertSnippet = (snippet) => {
    setNotes((prev) => (prev ? `${prev}\n${snippet}` : snippet));
  };

  const handleExport = () => {
    const blob = new Blob([notes || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rienvastudy-notes-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1">
          <button
            onClick={() => insertSnippet('**bold text**')}
            className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            title="Bold"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => insertSnippet('*italic text*')}
            className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            title="Italic"
          >
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => insertSnippet('## Heading')}
            className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            title="Heading"
          >
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => insertSnippet('- [ ] Task item')}
            className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            title="Checklist item"
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setPreview((p) => !p)}
            className={`p-1.5 rounded-lg transition cursor-pointer ${
              preview ? 'bg-[var(--accent-soft)] text-[var(--accent)]' : 'hover:bg-white/10'
            }`}
            title={preview ? 'Edit Markdown' : 'Preview Markdown'}
          >
            {preview ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleExport}
            className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            title="Export TXT"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setNotes('')}
            className="p-1.5 rounded-lg hover:bg-white/10 hover:text-rose-400 transition cursor-pointer"
            title="Clear notes"
          >
            <Eraser className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {preview ? (
        <div
          className={`min-h-[12rem] max-h-60 overflow-y-auto px-3 py-2.5 rounded-xl border text-xs leading-relaxed ${
            isLightTheme ? 'bg-white/60 border-slate-900/10' : 'bg-black/25 border-white/10'
          }`}
          dangerouslySetInnerHTML={{
            __html: notes ? renderMarkdown(notes) : '<span class="opacity-50">Nothing to preview yet.</span>',
          }}
        />
      ) : (
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Write markdown notes... (auto-saved)"
          rows={9}
          className={`w-full px-3 py-2.5 rounded-xl text-xs border outline-none resize-none leading-relaxed font-mono ${
            isLightTheme
              ? 'bg-white/60 border-slate-900/10 focus:border-[var(--accent)]'
              : 'bg-black/25 border-white/10 focus:border-[var(--accent)]'
          }`}
        />
      )}
    </div>
  );
}
