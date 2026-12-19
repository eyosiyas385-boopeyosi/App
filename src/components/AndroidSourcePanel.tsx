import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { ANDROID_PROJECT_FILES } from '../data/androidProject';

export const AndroidSourcePanel: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const file = ANDROID_PROJECT_FILES[selectedIndex];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failures in restricted iframes
    }
  };

  const handleDownloadFile = () => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.label.replace(/\//g, '_');
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadBundle = () => {
    const combined = ANDROID_PROJECT_FILES.map(
      (f) =>
        `====================================================================\n` +
        `FILE: ${f.path}\n` +
        `====================================================================\n\n` +
        f.content
    ).join('\n\n');
    const blob = new Blob([combined], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'OfflineUssdDialer-Kotlin-Compose-Bundle.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-white">Kotlin & Jetpack Compose Source</h3>
          <p className="text-xs text-zinc-500 mt-0.5 leading-relaxed">
            Ready-to-paste Android Studio starter files using Room for offline storage, with zero internet or telephony execution permissions.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadBundle}
          className="h-9 px-3 rounded-xl bg-[#00c853] hover:bg-[#00e676] text-black text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          All files
        </button>
      </div>

      {/* File Selector Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {ANDROID_PROJECT_FILES.map((item, idx) => (
          <button
            key={item.path}
            type="button"
            onClick={() => {
              setSelectedIndex(idx);
              setCopied(false);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedIndex === idx
                ? 'bg-[#232328] text-[#00c853] font-medium'
                : 'bg-[#101013] text-zinc-400 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Code Viewer */}
      <div className="rounded-2xl bg-[#0a0a0c] border border-white/[0.08] overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-white/[0.06] flex items-center justify-between gap-2 bg-[#111114]">
          <div className="flex items-center gap-2 min-w-0">
            <FileCode2 className="w-3.5 h-3.5 text-[#00c853] shrink-0" />
            <span className="font-mono text-[11px] text-zinc-300 truncate">{file.path}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="h-7 px-2.5 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-[11px] text-zinc-200 flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-[#00c853]" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={handleDownloadFile}
              className="h-7 px-2.5 rounded-md bg-white/[0.06] hover:bg-white/[0.12] text-[11px] text-zinc-200 flex items-center gap-1 cursor-pointer"
              aria-label={`Download ${file.label}`}
            >
              <Download className="w-3 h-3" />
            </button>
          </div>
        </div>
        <pre className="p-4 text-[11.5px] leading-[1.6] font-mono text-zinc-300 overflow-x-auto max-h-[420px] dialer-scroll">
          <code>{file.content}</code>
        </pre>
      </div>
    </div>
  );
};
