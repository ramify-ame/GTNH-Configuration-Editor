import { useState } from 'preact/hooks';
import { Check, Copy } from 'lucide-preact';
import { runtime } from '../state/desktop.js';
import { report } from '../state/feedback.js';

export function CopyButton({ text, label = '复制路径' }) {
  const [copied, setCopied] = useState(false);
  const Icon = copied ? Check : Copy;
  function copy() {
    runtime.ClipboardSetText(text).then(
      () => setCopied(true),
      (error) => report('复制失败', error),
    );
  }
  return (
    <button class="inline-link" title={label} onClick={copy}>
      <Icon size={14} />
      {copied ? '已复制' : label}
    </button>
  );
}
