import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

export default function CodeBlock({
  code = '',
  language = 'cpp',
  title = '',
  badge = '',
  maxHeight = '420px',
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-borderline bg-[#0b1018]">
      <div className="flex items-center justify-between border-b border-borderline bg-elevated/80 px-3.5 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            {language}
          </span>
          {title ? (
            <span className="truncate text-xs font-medium text-slate-200">{title}</span>
          ) : null}
          {badge ? (
            <span className="badge bg-pulse/15 text-pulse-bright border border-pulse/25">
              {badge}
            </span>
          ) : null}
        </div>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md border border-borderline bg-canvas/70 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-pulse/50 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre
        style={{ maxHeight }}
        className="overflow-auto p-4 font-mono text-[13px] leading-relaxed text-slate-200"
      >
        <code>{code || '// No code available'}</code>
      </pre>
    </div>
  );
}
