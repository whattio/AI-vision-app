import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Key, X, ExternalLink, Check, AlertCircle, Trash2, ShieldCheck } from 'lucide-react';
import { getStoredGeminiKey, setStoredGeminiKey, removeStoredGeminiKey } from '../lib/geminiAuth';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onKeySaved?: () => void;
}

export default function ApiKeyModal({ isOpen, onClose, onKeySaved }: ApiKeyModalProps) {
  const [keyInput, setKeyInput] = useState('');
  const [savedKey, setSavedKey] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info', text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      const current = getStoredGeminiKey();
      setSavedKey(current);
      setKeyInput(current);
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!keyInput.trim()) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid Gemini API key.' });
      return;
    }
    setStoredGeminiKey(keyInput.trim());
    setSavedKey(keyInput.trim());
    setStatusMessage({ type: 'success', text: 'Gemini API key saved to local browser storage.' });
    if (onKeySaved) onKeySaved();
  };

  const handleClear = () => {
    removeStoredGeminiKey();
    setSavedKey('');
    setKeyInput('');
    setStatusMessage({ type: 'info', text: 'Key removed. Visual AI will use server .env if configured.' });
    if (onKeySaved) onKeySaved();
  };

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="bg-[#07090f] border border-[#00f0ff]/30 rounded-xl max-w-md w-full p-6 shadow-[0_0_50px_rgba(0,240,255,0.15)] flex flex-col gap-4 relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/30">
              <Key className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-orbitron text-sm text-white font-bold uppercase tracking-wider">
                Gemini AI Vision Key
              </h3>
              <span className="font-chakra text-[10px] text-gray-400">BYOK — Bring Your Own Key</span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded border border-gray-800 text-gray-400 hover:text-white hover:border-gray-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Info */}
        <p className="font-rajdhani text-xs text-gray-300 leading-relaxed">
          To run OCR text extraction and Multimodal AI product identification, enter your Google Gemini API key. 
          Your key remains private in your browser's local storage and is never persisted to any central database.
        </p>

        {/* AI Studio Link */}
        <a 
          href="https://aistudio.google.com/app/apikey" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center justify-between p-3 rounded bg-amber-400/10 border border-amber-400/30 text-amber-400 hover:bg-amber-400/20 transition-colors text-xs font-chakra tracking-wide"
        >
          <span>Get a Free Gemini Key (Google AI Studio)</span>
          <ExternalLink className="w-4 h-4 shrink-0" />
        </a>

        {/* Input */}
        <div className="flex flex-col gap-1.5">
          <label className="font-orbitron text-[10px] text-[#00f0ff] uppercase tracking-widest">
            API Key
          </label>
          <input 
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Enter your Gemini API key..."
            className="w-full bg-black/60 border border-gray-800 focus:border-[#00f0ff] text-white rounded p-3 text-xs font-mono outline-none transition-colors"
          />
        </div>

        {/* Status Message */}
        {statusMessage && (
          <div className={`p-2.5 rounded text-xs font-chakra flex items-center gap-2 ${
            statusMessage.type === 'success' ? 'bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30' :
            statusMessage.type === 'error' ? 'bg-red-500/10 text-red-400 border border-red-500/30' :
            'bg-gray-800/50 text-gray-300 border border-gray-700'
          }`}>
            {statusMessage.type === 'success' && <Check className="w-4 h-4 shrink-0" />}
            {statusMessage.type === 'error' && <AlertCircle className="w-4 h-4 shrink-0" />}
            {statusMessage.type === 'info' && <ShieldCheck className="w-4 h-4 shrink-0" />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleSave}
            className="flex-1 py-3 bg-[#00f0ff]/20 hover:bg-[#00f0ff] text-[#00f0ff] hover:text-black border border-[#00f0ff] font-orbitron font-bold text-xs uppercase tracking-widest rounded transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)]"
          >
            Save Key
          </button>
          {savedKey && (
            <button
              onClick={handleClear}
              className="px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-orbitron text-xs rounded transition-colors flex items-center justify-center gap-1"
              title="Clear stored key"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Footer note */}
        <div className="pt-2 border-t border-gray-900 text-center font-chakra text-[9px] text-gray-500">
          QR codes, DataMatrix, and GS1 Digital Link parsing work 100% offline without an API key.
        </div>
      </div>
    </div>,
    document.body
  );
}
