import { useRef, useState, useCallback } from 'react';

import Webcam from 'react-webcam';
import { Camera, RefreshCcw, AlertTriangle, ChevronLeft, Key, ExternalLink } from 'lucide-react';
import { getGeminiAuthHeaders, setStoredGeminiKey } from '../../lib/geminiAuth';

export default function OcrScannerStep({ onSkip, onSuccess }: { onSkip: () => void, onSuccess: (p: any) => void }) {
  const webcamRef = useRef<Webcam>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [extractedSerial, setExtractedSerial] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isMissingApiKey, setIsMissingApiKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');

  const capture = useCallback(async () => {
    const src = webcamRef.current?.getScreenshot();
    if (src) {
      setImageSrc(src);
      await analyzeImage(src);
    }
  }, [webcamRef]);

  const analyzeImage = async (overrideSrc?: string) => {
    const targetSrc = overrideSrc || imageSrc;
    if (!targetSrc) return;
    
    setAnalyzing(true);
    setError(null);

    try {
      const base64Data = targetSrc.split(',')[1];
      const mimeType = targetSrc.split(';')[0].split(':')[1] || 'image/jpeg';
      const prompt = 'You are an industrial OCR and Barcode scanner. Locate and extract the primary serial number, MAC address, or identifying code from this image. If there is a 1D or 2D Barcode visible, prioritize reading the data directly from the barcode lines/pattern as it is more accurate than the tiny printed text. Do not include prefixes like S/N or MAC. Return ONLY the alphanumeric characters (minimum 5, maximum 32). Pay EXTREMELY close attention to the difference between the letter "O" and the number "0". In industrial serial numbers, the number "0" is significantly more common than the letter "O".';

      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...getGeminiAuthHeaders()
        },
        body: JSON.stringify({ base64Data, mimeType, prompt })
      });

      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401 || data.error === 'NO_API_KEY' || String(data.message || '').includes('API key')) {
          setIsMissingApiKey(true);
        }
        throw new Error(data.message || data.error || 'Backend analysis failed');
      }

      const extractedText = data.text || '';
      const cleaned = extractedText.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (cleaned.length < 5) throw new Error(`Extracted text was too short or illegible.`);
      
      setExtractedSerial(cleaned);
    } catch (err: any) {
      setError(err.message || 'Gemini Vision AI rejected the image extraction due to low legibility.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSkip = () => {
    if (extractedSerial) {
      onSuccess({ extractedValue: extractedSerial, imageSrc: imageSrc || undefined, isUnit: true });
    } else {
      onSkip();
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center p-4 animate-in fade-in slide-in-from-right duration-300">
      <div className="text-center mb-6 w-full pt-4">
        <h2 className="font-orbitron text-lg text-[#00ff9d] text-glow uppercase tracking-widest">Serial OCR</h2>
        <p className="font-rajdhani text-sm text-gray-400">Scan engraved or printed Unit Serial</p>
      </div>

      <div className="relative border border-[#00ff9d]/50 bg-[#050505] p-2 rounded-lg max-w-sm w-full aspect-[3/4] box-glow">
        {!imageSrc ? (
          <>
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={{ facingMode: "environment" }}
              className="w-full h-full object-cover rounded filter grayscale-[20%] contrast-125"
            />
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-8">
              <div className="w-full h-32 border border-[#00ff9d]/50 bg-[#00ff9d]/5 relative shadow-[0_0_15px_rgba(0,255,157,0.3)]"></div>
              <div className="absolute top-1/4 left-1/2 -translate-x-1/2 bg-black/80 px-3 py-1 rounded text-[#00ff9d] font-chakra text-xs tracking-widest uppercase border border-[#00ff9d]/30 whitespace-nowrap">
                Align S/N Here
              </div>
            </div>
          </>
        ) : (
          <img src={imageSrc} className="w-full h-full object-cover rounded" />
        )}

        {analyzing && (
           <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center z-20">
             <div className="w-16 h-16 border-2 border-[#00ff9d]/20 border-t-[#00ff9d] rounded-full animate-spin mb-4 shadow-[0_0_20px_rgba(0,255,157,0.8)]"></div>
             <span className="font-orbitron font-bold tracking-widest text-[#00ff9d] text-glow-action animate-pulse uppercase">OCR Extracting...</span>
           </div>
        )}
      </div>

      {error ? (
        isMissingApiKey ? (
          <div className="mt-6 p-5 bg-[#07090f] border border-[#00ff9d]/40 rounded-xl flex flex-col gap-4 w-full max-w-sm box-glow shadow-[0_0_25px_rgba(0,255,157,0.15)] animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-[#00ff9d]/10 text-[#00ff9d] border border-[#00ff9d]/30">
                <Key className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h3 className="font-orbitron text-xs text-[#00ff9d] font-bold uppercase tracking-wider">Gemini API Key Needed</h3>
                <span className="font-chakra text-[10px] text-gray-400">Bring Your Own Key (BYOK)</span>
              </div>
            </div>

            <p className="font-rajdhani text-xs text-gray-300 text-left leading-relaxed">
              Serial & MAC address OCR requires a Google Gemini key. Get a 100% free key from Google AI Studio:
            </p>

            <a 
              href="https://aistudio.google.com/app/apikey" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-between p-2.5 rounded bg-amber-400/10 border border-amber-400/30 text-amber-400 hover:bg-amber-400/20 text-xs font-chakra tracking-wide"
            >
              <span>Get Free Key (Google AI Studio)</span>
              <ExternalLink className="w-4 h-4 shrink-0" />
            </a>

            <div className="flex flex-col gap-1.5 text-left">
              <input 
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Paste your Gemini API key here"
                className="w-full bg-black/60 border border-gray-700 focus:border-[#00ff9d] text-white rounded p-3 text-xs font-mono outline-none"
              />
            </div>

            <button
              onClick={() => {
                if (apiKeyInput.trim()) {
                  setStoredGeminiKey(apiKeyInput.trim());
                  setIsMissingApiKey(false);
                  setError(null);
                  analyzeImage();
                }
              }}
              className="w-full py-3 bg-[#00ff9d]/20 hover:bg-[#00ff9d] text-[#00ff9d] hover:text-black border border-[#00ff9d] font-orbitron font-bold text-xs uppercase tracking-widest rounded transition-all"
            >
              Save Key & Extract
            </button>

            <button 
              onClick={handleSkip}
              className="text-gray-500 font-chakra text-[10px] tracking-widest uppercase hover:text-white transition-colors"
            >
              Skip OCR & Return
            </button>
          </div>
        ) : (
          <div className="mt-6 p-5 bg-red-900/10 border border-red-500/50 rounded flex flex-col items-center gap-4 w-full max-w-sm box-glow-action relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
            <div className="flex items-center gap-3 w-full">
              <div className="p-2 bg-red-500/20 rounded">
                 <AlertTriangle className="text-red-500 w-6 h-6 flex-shrink-0" />
              </div>
              <div>
                 <h3 className="font-orbitron text-red-500 font-bold uppercase tracking-widest text-sm text-glow text-left">Read Failed</h3>
                 <p className="font-rajdhani text-xs text-red-400/90 text-left leading-tight mt-1">Serial label is missing, illegible, or heavily degraded.</p>
              </div>
            </div>

            <button 
               onClick={handleSkip}
               className="w-full py-4 bg-transparent border border-gray-600 text-gray-400 font-orbitron font-bold text-xs tracking-widest transition-colors flex items-center hover:text-white justify-center gap-2 rounded mt-2"
            >
               <ChevronLeft className="w-4 h-4 ml-[-4px]" /> RETURN TO DASHBOARD
            </button>
            
            <button onClick={() => {setImageSrc(null); setError(null);}} className="text-gray-500 font-chakra text-[10px] tracking-widest uppercase hover:text-white transition-colors">
              Tap here to try extraction again
            </button>
          </div>
        )
      ) : extractedSerial && !analyzing ? (
        <div className="mt-6 flex flex-col gap-4 w-full max-w-sm">
          <div className="p-4 bg-black/80 border border-[#00ff9d] rounded text-center box-glow-action relative">
            <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#050505] px-2 font-chakra text-[10px] uppercase text-[#00ff9d] tracking-widest">
              AI Detected Serial
            </span>
            <input 
              value={extractedSerial} 
              onChange={(e) => setExtractedSerial(e.target.value.toUpperCase())}
              className="bg-transparent border-b border-white/20 text-center w-full font-orbitron text-2xl text-white py-2 focus:outline-none"
            />
          </div>
          <button onClick={handleSkip} className="w-full py-4 bg-[#00ff9d]/20 border border-[#00ff9d] text-[#00ff9d] font-orbitron font-bold text-sm tracking-widest flex items-center justify-center gap-2 hover:bg-[#00ff9d] hover:text-black transition-colors rounded">
            <ChevronLeft className="w-5 h-5" /> RETURN TO DASHBOARD (SAVED)
          </button>
          <button onClick={() => {setImageSrc(null); setExtractedSerial('');}} className="w-full py-3 border border-gray-600 text-gray-400 font-chakra text-xs tracking-wider uppercase hover:text-white hover:border-white transition-colors flex items-center justify-center gap-2 rounded">
            <RefreshCcw className="w-4 h-4" /> Retake
          </button>
        </div>
      ) : (
        <div className="mt-auto pt-8 w-full max-w-sm flex flex-col gap-4">
          {!imageSrc && (
            <button onClick={capture} className="w-full py-4 bg-[#00ff9d] text-black font-orbitron font-bold tracking-widest text-sm hover:bg-[#00ff9d]/80 transition-colors flex items-center justify-center gap-2 rounded shadow-[0_0_20px_rgba(0,255,157,0.4)]">
              <Camera className="w-5 h-5" /> EXAMINE LABEL
            </button>
          )}
          <button onClick={handleSkip} className="w-full py-4 bg-white/5 border border-white/20 rounded font-orbitron text-xs tracking-widest text-white hover:bg-white/10 transition-colors flex justify-center items-center gap-2">
            <ChevronLeft className="w-4 h-4" /> RETURN TO DASHBOARD
          </button>
        </div>
      )}
    </div>
  );
}
