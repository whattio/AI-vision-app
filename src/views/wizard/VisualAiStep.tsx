import { useRef, useState, useCallback } from 'react';

import Webcam from 'react-webcam';
import { Camera, AlertTriangle, Eye, Link, ChevronLeft, Key, ExternalLink } from 'lucide-react';
import { getGeminiAuthHeaders, setStoredGeminiKey } from '../../lib/geminiAuth';

export default function VisualAiStep({ onSkip, onSuccess }: { onSkip: () => void, onSuccess: (p: any) => void }) {
  const webcamRef = useRef<Webcam>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [inferredModel, setInferredModel] = useState<{name: string, brand?: string, confidence: string, url: string, match?: boolean} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMissingApiKey, setIsMissingApiKey] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [targetUrl, setTargetUrl] = useState<string>('');
  const [isModifyingBrand, setIsModifyingBrand] = useState(false);
  const [manualBrand, setManualBrand] = useState('');

  const capture = useCallback(async () => {
    const src = webcamRef.current?.getScreenshot();
    if (src) {
      setImageSrc(src);
      await analyzeImage(src);
    }
  }, [webcamRef, targetUrl]);

  const analyzeImage = async (overrideSrc?: string) => {
    const targetSrc = overrideSrc || imageSrc;
    if (!targetSrc) return;
    
    setAnalyzing(true);
    setError(null);

    try {
      let catalogContext = "";
      try {
        const catalogRes = await fetch('/api/catalog');
        if (catalogRes.ok) {
           const catalog = await catalogRes.json();
           if (catalog.success && catalog.data && catalog.data.length > 0) {
              const items = catalog.data.map((c: any) => `- Brand: ${c.brand}, Model: ${c.product_name}`).join('\n');
              catalogContext = `\n\nCRITICAL CONTEXT - DATA LAKE CATALOG:\nBefore guessing, check if the image matches any of these known registered products in our Data Lake:\n${items}\nIf there is a visual match, you MUST return exactly the matching brand and model names from this list to ensure proper resolution. If not, make your best guess.`;
           }
        }
      } catch (e) {
        console.warn("Failed to load catalog for RAG context", e);
      }

      const base64Data = targetSrc.split(',')[1];
      const mimeType = targetSrc.split(';')[0].split(':')[1] || 'image/jpeg';

      const prompt = targetUrl 
        ? `You are an AI performing comparative visual validation. 
A known product reference URL was provided: ${targetUrl}
Compare the physical item in the image with the characteristics you would expect from that target product.
Return exactly this JSON format:
{
  "name": "Human readable guess of the product type/model seen",
  "confidence": "percentage 0-100",
  "match": true or false,
  "url": "${targetUrl}"
}`
        : `You are a visual product recognition system for industrial and consumer goods.
Look at this product and identify the model based on its shape, color, and distinct features.${catalogContext}
Return exactly this JSON format:
{
  "name": "Human readable guess of the product type/model",
  "brand": "The manufacturer brand name (or 'Unknown' if not obvious)",
  "sku": "The SKU, Article Number, ArtNo, or Part Number printed on the product/label (or 'N/A' if not visible)",
  "confidence": "percentage 0-100",
  "url": "https://whatt.io/p/model-[A-Z-0-9]"
}`;

      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...getGeminiAuthHeaders()
        },
        body: JSON.stringify({ 
          base64Data, 
          mimeType, 
          prompt, 
          responseMimeType: "application/json" 
        })
      });

      const data = await response.json();
      if (!response.ok) {
        if (response.status === 401 || data.error === 'NO_API_KEY' || String(data.message || '').includes('API key')) {
          setIsMissingApiKey(true);
        }
        throw new Error(data.message || data.error || 'Backend analysis failed');
      }

      const extractedText = data.text || '';
      const parsed = JSON.parse(extractedText);
      setInferredModel(parsed);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Gemini Vision AI failed to recognize the product.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSkip = () => {
    if (inferredModel) {
      onSuccess({ extractedValue: inferredModel.brand || 'Unknown', raw: inferredModel, imageSrc: imageSrc || undefined, isUnit: false });
    } else {
      onSkip();
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center p-4 animate-in fade-in slide-in-from-right duration-300">
      <div className="text-center mb-4 w-full pt-4">
        <h2 className="font-orbitron text-lg text-amber-400 text-glow uppercase tracking-widest">Visual Analysis</h2>
        <p className="font-rajdhani text-sm text-gray-400">Capture full product for ID estimation</p>
      </div>

      <div className="relative border border-amber-400/50 bg-[#050505] p-2 rounded-lg max-w-sm w-full aspect-square box-glow shadow-[0_0_15px_rgba(251,191,36,0.1)]">
        {!imageSrc ? (
          <>
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              videoConstraints={{ facingMode: "environment" }}
              className="w-full h-full object-cover rounded"
            />
            <div className="absolute inset-x-8 inset-y-12 pointer-events-none border-2 border-dashed border-amber-400/50 flex items-center justify-center">
              <div className="bg-black/60 px-3 py-1 rounded text-amber-400 font-chakra text-[10px] tracking-widest uppercase">
                Fit Product into Frame
              </div>
            </div>
          </>
        ) : (
          <img src={imageSrc} className="w-full h-full object-cover rounded filter grayscale-[30%]" />
        )}

        {analyzing && (
           <div className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-20">
             <Eye className="w-12 h-12 text-amber-400 animate-pulse mb-4 drop-shadow-[0_0_15px_rgba(251,191,36,0.8)]" />
             <span className="font-orbitron font-bold text-amber-400 text-glow-action animate-pulse uppercase tracking-widest text-sm">
               {targetUrl ? "Validating Match..." : "AI Inferencing..."}
             </span>
           </div>
        )}
      </div>

      {error ? (
        isMissingApiKey ? (
          <div className="mt-6 p-5 bg-[#07090f] border border-[#00f0ff]/40 rounded-xl flex flex-col gap-4 w-full max-w-sm box-glow shadow-[0_0_25px_rgba(0,240,255,0.15)] animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded bg-[#00f0ff]/10 text-[#00f0ff] border border-[#00f0ff]/30">
                <Key className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h3 className="font-orbitron text-xs text-[#00f0ff] font-bold uppercase tracking-wider">Gemini API Key Needed</h3>
                <span className="font-chakra text-[10px] text-gray-400">Bring Your Own Key (BYOK)</span>
              </div>
            </div>

            <p className="font-rajdhani text-xs text-gray-300 text-left leading-relaxed">
              Visual AI inference requires a Google Gemini key. Get a 100% free key from Google AI Studio:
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
                className="w-full bg-black/60 border border-gray-700 focus:border-[#00f0ff] text-white rounded p-3 text-xs font-mono outline-none"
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
              className="w-full py-3 bg-[#00f0ff]/20 hover:bg-[#00f0ff] text-[#00f0ff] hover:text-black border border-[#00f0ff] font-orbitron font-bold text-xs uppercase tracking-widest rounded transition-all"
            >
              Save Key & Analyze
            </button>

            <button 
              onClick={handleSkip}
              className="text-gray-500 font-chakra text-[10px] tracking-widest uppercase hover:text-white transition-colors"
            >
              Skip Visual AI & Return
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
                 <h3 className="font-orbitron text-red-500 font-bold uppercase tracking-widest text-sm text-glow text-left">Inference Failed</h3>
                 <p className="font-rajdhani text-xs text-red-400/90 text-left leading-tight mt-1">{error}</p>
              </div>
            </div>

            <button 
               onClick={handleSkip}
               className="w-full py-4 bg-transparent border border-gray-600 text-gray-400 font-orbitron font-bold text-xs tracking-widest transition-colors flex items-center hover:text-white justify-center gap-2 rounded mt-2"
            >
               <ChevronLeft className="w-4 h-4 ml-[-4px]" /> RETURN TO DASHBOARD
            </button>
            
            <button onClick={() => {setImageSrc(null); setError(null);}} className="text-gray-500 font-chakra text-[10px] tracking-widest uppercase hover:text-white transition-colors">
              Tap here to try visual capture again
            </button>
          </div>
        )
      ) : inferredModel && !analyzing ? (
        <div className="mt-6 flex flex-col gap-4 w-full max-w-sm">
          <div className={`p-4 bg-black/80 border ${inferredModel.match === false ? 'border-red-500' : 'border-amber-400'} rounded text-left relative shadow-[0_0_15px_rgba(251,191,36,0.1)]`}>
            <span className={`absolute -top-2 left-2 bg-[#050505] px-1 font-chakra text-[10px] uppercase ${inferredModel.match === false ? 'text-red-500' : 'text-amber-400'} tracking-widest`}>
              {inferredModel.match !== undefined ? (inferredModel.match ? "Match Verified" : "Match Failed") : "AI Match Found"}
            </span>
            <div className="font-rajdhani text-sm text-gray-300">
               <strong className="text-white text-base block mb-1">{inferredModel.name}</strong>
               Brand: <span className="text-white font-bold">{inferredModel.brand || 'Unknown'}</span><br/>
               Confidence: <span className="text-amber-400 font-bold">{inferredModel.confidence}</span>
            </div>
          </div>
          
          {isModifyingBrand ? (
             <div className="flex flex-col gap-2">
               <input 
                 type="text" 
                 value={manualBrand} 
                 onChange={(e) => setManualBrand(e.target.value)} 
                 className="bg-[#050505] border border-amber-400/50 text-white p-3 rounded font-chakra outline-none focus:border-amber-400"
                 placeholder="Enter Brand Name"
               />
               <button 
                 onClick={() => onSuccess({ extractedValue: manualBrand || 'Unknown', raw: inferredModel, imageSrc: imageSrc || undefined, isUnit: false })}
                 className="w-full py-4 bg-amber-400/20 border border-amber-400 text-amber-400 font-orbitron font-bold text-sm tracking-widest flex items-center justify-center gap-2 hover:bg-amber-400 hover:text-black transition-colors rounded mt-2"
               >
                 SAVE BRAND & PROCEED
               </button>
             </div>
          ) : (
            <div className="flex flex-col gap-2">
               <button 
                 onClick={() => onSuccess({ extractedValue: inferredModel.brand || 'Unknown', raw: inferredModel, imageSrc: imageSrc || undefined, isUnit: false })}
                 className="w-full py-4 bg-amber-400/20 border border-amber-400 text-amber-400 font-orbitron font-bold text-sm tracking-widest flex items-center justify-center gap-2 hover:bg-amber-400 hover:text-black transition-colors rounded shadow-[0_0_15px_rgba(251,191,36,0.15)]"
               >
                 EXACT MATCH
               </button>
               <div className="flex gap-2">
                 <button 
                   onClick={() => onSuccess({ extractedValue: inferredModel.brand || 'Unknown', raw: { ...inferredModel, name: 'Unknown Product' }, imageSrc: imageSrc || undefined, isUnit: false })}
                   className="flex-1 py-2 border border-amber-400/50 text-amber-400/80 font-chakra text-[10px] font-bold tracking-wider uppercase hover:bg-amber-400/10 hover:text-amber-400 transition-colors rounded text-center leading-tight"
                 >
                   ONLY BRAND<br/>IS CORRECT
                 </button>
                 <button 
                   onClick={() => { setIsModifyingBrand(true); setManualBrand(inferredModel.brand || ''); }}
                   className="flex-1 py-2 border border-gray-600 text-gray-400 font-chakra text-[10px] tracking-wider uppercase hover:text-white hover:border-gray-400 transition-colors rounded text-center leading-tight"
                 >
                   MODIFY<br/>BRAND
                 </button>
                 <button 
                   onClick={() => onSuccess({ extractedValue: 'Unknown', raw: { ...inferredModel, name: 'Unknown Product', brand: 'Unknown' }, imageSrc: imageSrc || undefined, isUnit: false })}
                   className="flex-1 py-2 border border-gray-600 text-gray-400 font-chakra text-[10px] tracking-wider uppercase hover:text-white hover:border-gray-400 transition-colors rounded text-center leading-tight"
                 >
                   I DON'T<br/>KNOW
                 </button>
               </div>
            </div>
          )}
          
          <button onClick={() => {setImageSrc(null); setInferredModel(null); setIsModifyingBrand(false);}} className="w-full mt-2 py-3 border border-red-900/50 text-red-500/70 font-chakra text-xs tracking-wider uppercase hover:text-red-500 transition-colors">
             Retake Photo
          </button>
        </div>
      ) : (
        <div className="mt-4 w-full max-w-sm flex flex-col gap-3 pb-8">
          {!imageSrc && (
            <>
              <div className="flex bg-[#050505] border border-gray-700 rounded overflow-hidden shadow-inner px-2 py-1 focus-within:border-amber-400/50 transition-colors">
                <Link className="text-gray-500 w-4 h-4 self-center ml-1" />
                <input 
                  type="text" 
                  value={targetUrl}
                  onChange={(e) => setTargetUrl(e.target.value)}
                  placeholder="Optional: Target Model URL" 
                  className="bg-transparent border-none text-xs text-white font-chakra tracking-widest w-full p-2 outline-none placeholder:text-gray-600"
                />
              </div>
              
              <button onClick={capture} className="w-full py-4 bg-amber-400 text-black font-orbitron font-bold tracking-widest text-sm hover:bg-amber-500 transition-colors flex items-center justify-center gap-2 rounded shadow-[0_0_20px_rgba(251,191,36,0.4)] mt-1">
                <Camera className="w-5 h-5" /> {targetUrl ? "VALIDATE MATCH" : "ANALYZE VISUAL SHAPE"}
              </button>
            </>
          )}
          <button onClick={handleSkip} className="w-full py-4 mt-2 bg-white/5 border border-white/20 rounded font-orbitron text-xs tracking-widest text-white hover:bg-white/10 transition-colors flex justify-center items-center gap-2">
            <ChevronLeft className="w-4 h-4" /> RETURN TO DASHBOARD
          </button>
        </div>
      )}
    </div>
  );
}
