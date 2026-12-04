import { createPortal } from 'react-dom';
import { ShieldCheck, X, Copy, Check, ExternalLink, Briefcase, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface LicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LicenseModal({ isOpen, onClose }: LicenseModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const licenseText = `GNU Affero General Public License v3.0 (AGPL-3.0-only) + Dual Commercial License

Copyright (c) 2026 Asgaard Technology / whatt.io (created by Stefan Larsson)

1. Open Source License (GNU AGPLv3):
   This program is free software: you can redistribute it and/or modify it under
   the terms of the GNU Affero General Public License as published by the Free
   Software Foundation, version 3 of the License (see LICENSE).

   If you run a modified version over a network (as a hosted web app, SaaS, or API),
   AGPLv3 requires making the complete corresponding source code available under AGPLv3.

2. Commercial License (No AGPLv3 Copyleft Obligations):
   Organizations wishing to embed, modify, or white-label this software inside
   proprietary products or hosted commercial services—or connect to whatt.io Core SaaS
   and Asgaard Agentic OS—may obtain a Commercial License.

   See COMMERCIAL-LICENSE.md or contact info@whatt.io.
   Repository: https://github.com/whattio/AI-vision-app`;

  const handleCopy = () => {
    navigator.clipboard.writeText(licenseText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#07090f] border border-[#00ff9d]/40 rounded-2xl max-w-lg w-full p-6 shadow-[0_0_50px_rgba(0,255,157,0.2)] flex flex-col gap-4 relative overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Glow accent */}
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-gradient-to-br from-[#00ff9d]/30 to-[#00f0ff]/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-gradient-to-tr from-[#ec4899]/30 to-[#a855f7]/20 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-800 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#00ff9d]/20 to-[#00f0ff]/10 text-[#00ff9d] border border-[#00ff9d]/40 shadow-[0_0_15px_rgba(0,255,157,0.3)]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-orbitron text-sm text-white font-black uppercase tracking-wider">
                  GNU AGPLv3 + Dual Commercial
                </h3>
                <span className="font-mono text-[9px] bg-[#00ff9d]/20 text-[#00ff9d] border border-[#00ff9d]/40 px-2 py-0.5 rounded-full font-bold">
                  OPEN SOURCE
                </span>
              </div>
              <span className="font-chakra text-[11px] text-gray-400 flex items-center gap-1 mt-0.5">
                By <strong className="text-white">Asgaard Technology / whatt.io</strong> • <a href="https://github.com/whattio/AI-vision-app" target="_blank" rel="noreferrer" className="text-[#00f0ff] hover:underline flex items-center gap-0.5">github.com/whattio/AI-vision-app <ExternalLink className="w-2.5 h-2.5" /></a>
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border border-gray-800 text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-2 text-xs font-chakra relative z-10">
          <div className="p-2.5 rounded-xl bg-black/50 border border-[#00ff9d]/30 text-gray-200 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-[#00ff9d] font-bold text-[11px] uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5" /> Free AGPLv3 Open Source
            </div>
            <p className="text-[10px] text-gray-400 leading-tight">
              Free to use, inspect, self-host, fork, and extend under GNU AGPLv3. Network modifications remain open.
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-black/50 border border-amber-400/30 text-gray-200 flex flex-col gap-1">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px] uppercase tracking-wide">
              <Briefcase className="w-3.5 h-3.5" /> Commercial License
            </div>
            <p className="text-[10px] text-gray-400 leading-tight">
              Need proprietary embedding, white-labeling, or Asgaard Agentic OS? Contact info@whatt.io.
            </p>
          </div>
        </div>

        {/* License Summary Box */}
        <div className="relative z-10">
          <div className="flex items-center justify-between pb-1 text-[10px] font-orbitron uppercase tracking-widest text-gray-400">
            <span>License Notice (See LICENSE &amp; COMMERCIAL-LICENSE.md)</span>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 text-[#00ff9d] hover:text-white transition-colors"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'Copied!' : 'Copy Notice'}
            </button>
          </div>
          <div className="bg-black/80 border border-gray-800 rounded-xl p-3 max-h-44 overflow-y-auto font-mono text-[10px] text-gray-300 leading-relaxed scrollbar-thin">
            <pre className="whitespace-pre-wrap">{licenseText}</pre>
          </div>
        </div>

        {/* Attribution & Commercial Contact */}
        <div className="p-3 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-chakra leading-relaxed relative z-10">
          <strong>Full Legal Terms:</strong> Review <code className="text-white">LICENSE</code> (GNU AGPLv3), <code className="text-white">COMMERCIAL-LICENSE.md</code>, and <code className="text-white">NOTICE</code> in the repository, or visit <a href="https://asgaard.whattio.me" target="_blank" rel="noreferrer" className="underline text-white">asgaard.whattio.me</a>.
        </div>

        {/* Action Button */}
        <button
          onClick={onClose}
          className="w-full py-3 bg-gradient-to-r from-[#00ff9d] to-[#00f0ff] hover:from-[#00ff9d]/80 hover:to-[#00f0ff]/80 text-black font-orbitron font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(0,255,157,0.3)] relative z-10"
        >
          Got It, Thanks!
        </button>
      </div>
    </div>,
    document.body
  );
}
