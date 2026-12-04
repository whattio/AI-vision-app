import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Fingerprint, CheckCircle, Clock, Link as LinkIcon, ExternalLink, Activity, QrCode, Package, PackageCheck, Bookmark, BookmarkCheck } from 'lucide-react';
import { useMyDPPs } from '../lib/useMyDPPs';

export default function UnitDPPView() {
  const location = useLocation();
  const navigate = useNavigate();
  const { serialnumber } = useParams();
  const { unitDpp, serialNumber = serialnumber, url } = location.state || {};
  
  const { saveItem, removeItem, isSaved } = useMyDPPs();
  
  // Extract numeric ID from the model URL (e.g. from "...-2802" or ".../2802")
  const [resolvedUnitUrl, setResolvedUnitUrl] = useState<string>(() => {
    // If it's a known non-whatt.io URL, we don't try to construct a whatt.io redirect
    if (url && (url.includes('explorer.whattio.com') || url.includes('aegis-vault.eu'))) {
      return url.endsWith('/') ? `${url}${serialNumber}` : `${url}/${serialNumber}`;
    }

    const urlWithoutQuery = url?.split('?')[0] || '';
    const idMatch = urlWithoutQuery.match(/(?:-|\/)(\d+)\/?$/);
    return idMatch 
      ? `https://whatt.io/${idMatch[1]}/${serialNumber}` 
      : (url?.endsWith('/') ? `${url}${serialNumber}` : `${url}/${serialNumber}`);
  });
    
  const ownedId = `${resolvedUnitUrl}_owned`;
  const wishlistId = `${resolvedUnitUrl}_wishlist`;
  const savedAsOwned = isSaved(ownedId);
  const savedAsWishlist = isSaved(wishlistId);

  const [modelImage, setModelImage] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState<boolean>(true);

  useEffect(() => {
    if (!url) return;
    
    async function loadModelData() {
      if (!url.startsWith('http')) {
        setLoadingImage(false);
        return;
      }

      let proxyUrl = url;
      if (url.startsWith('https://whatt.io/')) {
        proxyUrl = url.replace('https://whatt.io/', '/whatt-proxy/');
      } else if (url.startsWith('https://explorer.whattio.com/')) {
        proxyUrl = url.replace('https://explorer.whattio.com/', '/explorer-proxy/');
      } else if (url.includes('aegis-vault.eu')) {
        const urlObj = new URL(url);
        proxyUrl = `/aegis-proxy/${urlObj.hostname}${urlObj.pathname}${urlObj.search}`;
      }

      const fetchUrl = `${proxyUrl}${proxyUrl.includes('?') ? '&' : '?'}format=JSON`;
      
      try {
        setLoadingImage(true);
        const res = await fetch(fetchUrl, { headers: { 'Accept': 'application/json' } });
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        const payload = data.data || data.product || data.item || data;
        
        // Prioritize internal product ID for the Unit DPP URL
        const internalId = payload.id || payload.sku;
        if (internalId && /^\d+$/.test(String(internalId))) {
          setResolvedUnitUrl(`https://whatt.io/${internalId}/${serialNumber}`);
        }
        
        const img = payload.main_image || payload.image || payload.imageUrl || payload.thumbnail || (payload.media && payload.media[0]?.original_url) || (payload.media && payload.media[0]?.url) || data.main_image || data.image || null;
        setModelImage(img || null);
      } catch (err) {
        console.error("Failed to fetch model image", err);
      } finally {
        setLoadingImage(false);
      }
    }
    loadModelData();
  }, [url]);

  if (!unitDpp) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <span className="font-orbitron tracking-widest text-brand">NO DATA</span>
        <button onClick={() => navigate('/scan')} className="mt-4 px-4 py-2 border border-brand text-brand">RESTART</button>
      </div>
    );
  }

  // The final unit-level deep link based on whatt.io URL structures

  const provisionInExplorer = () => {
    const redirectUrl = `https://explorer.whattio.com/?action=ai_provision&modelUrl=${encodeURIComponent(url)}&serial=${encodeURIComponent(serialNumber)}`;
    window.open(redirectUrl, '_blank');
  };

  return (
    <div className="flex-1 flex flex-col p-4 animate-in zoom-in-95 duration-500 delay-100 relative z-10 overflow-hidden">
      {/* Background celebration grid */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#00ff9d]/20 to-transparent pointer-events-none -z-10"></div>
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-screen" style={{ backgroundImage: "radial-gradient(#00ff9d 1px, transparent 1px)", backgroundSize: "30px 30px" }}></div>

      <div className="text-center mb-6 pt-2">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#00ff9d]/10 border border-[#00ff9d] shadow-[0_0_30px_rgba(0,255,157,0.4)] mb-3">
          <CheckCircle className="w-7 h-7 text-[#00ff9d]" />
        </div>
        <h2 className="font-orbitron text-xl text-[#00ff9d] text-glow-action uppercase tracking-widest">
          Unit Extracted
        </h2>
        <p className="font-rajdhani text-sm text-gray-400 mt-1">Ready for validation</p>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pb-10 pr-2">
        <div className="bg-[#050505] border-2 border-[#00ff9d]/50 rounded-lg p-5 box-glow-action relative group transition-all">
          <div className="absolute top-0 right-0 bg-[#00ff9d]/20 text-[#00ff9d] px-3 py-1 font-chakra text-[10px] tracking-widest rounded-bl-lg border-b border-l border-[#00ff9d]/40">
            {unitDpp.unitDetails.status}
          </div>

          <div className="mb-6 flex items-start gap-3">
            {modelImage ? (
                <div className="w-16 h-16 rounded border border-[#00ff9d]/30 bg-black/50 p-1 flex-shrink-0 shadow-[0_0_15px_rgba(0,255,157,0.15)] relative overflow-hidden">
                   <div className="absolute inset-0 opacity-[0.05]" style={{ backgroundImage: "radial-gradient(#00ff9d 1px, transparent 1px)", backgroundSize: "4px 4px" }}></div>
                   <img src={modelImage} alt="Unit Thumbnail" className="w-full h-full object-contain mix-blend-screen relative z-10" />
                </div>
            ) : loadingImage ? (
                <div className="w-16 h-16 rounded border border-gray-800 bg-black/50 flex flex-col items-center justify-center flex-shrink-0 animate-pulse">
                   <div className="w-4 h-4 border-2 border-[#00ff9d]/50 border-t-[#00ff9d] rounded-full animate-spin"></div>
                </div>
            ) : (
                <div className="w-16 h-16 rounded border border-gray-800 bg-black/50 flex flex-col items-center justify-center flex-shrink-0">
                   <Fingerprint className="w-6 h-6 text-[#00ff9d]/50" />
                </div>
            )}
            <div className="py-1">
              <span className="block font-chakra text-[10px] text-[#00ff9d]/70 uppercase">Unit Identifier (S/N)</span>
              <span className="block font-orbitron text-xl text-white tracking-widest">{serialNumber}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-px bg-white/10 border border-white/10 rounded overflow-hidden">
            <div className="bg-black/80 p-3">
              <span className="flex items-center gap-1 font-chakra text-[10px] text-gray-400 uppercase tracking-widest mb-1">
                <Clock className="w-3 h-3 text-brand" /> Captured
              </span>
              <span className="font-inter text-xs text-brand">Just Now</span>
            </div>
            <div className="bg-black/80 p-3">
              <span className="flex items-center gap-1 font-chakra text-[10px] text-gray-400 uppercase tracking-widest mb-1">
                <Activity className="w-3 h-3 text-brand" /> Engine
              </span>
              <span className="font-inter text-xs text-brand truncate" title="AI_OCR_PROVISIONING">AI Vision</span>
            </div>
          </div>
        </div>

        {/* Parent Model Connection */}
        <div className="mt-4 border-l-2 border-brand/50 pl-4 py-1 relative">
          <div className="absolute -left-[5px] top-1 w-2 h-2 rounded-full bg-brand box-glow"></div>
          <p className="font-chakra text-[10px] text-brand/70 uppercase tracking-widest mb-2">PARENT MODEL BINDING</p>
          
          <div className="bg-black/50 border border-white/10 rounded p-3">
            <h4 className="font-inter font-bold text-sm text-gray-200">{unitDpp.name || "Unknown Model"}</h4>
            <p className="font-rajdhani text-xs text-gray-500 mt-1 break-all flex items-center gap-1">
              <LinkIcon className="w-3 h-3 text-brand flex-shrink-0" />
              {url}
            </p>
          </div>
        </div>

        {/* Action Hub */}
        <div className="mt-8 relative hidden sm:block">
           <div className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-[#00ff9d]/30 to-transparent top-1/2 -z-10"></div>
        </div>

        <div className="mt-6 flex flex-col gap-3 pb-8">
          <p className="font-chakra text-[10px] text-[var(--tron-cyan)]/70 uppercase tracking-widest text-center mb-1 drop-shadow-[0_0_8px_rgba(0,243,255,0.4)] border-b border-[var(--tron-cyan)]/20 pb-2">
            DIGITAL TWIN LIFECYCLE ACTIONS
          </p>

          <button onClick={() => window.open(resolvedUnitUrl, '_blank')} className="w-full relative overflow-hidden group bg-[#00ff9d]/10 border border-[#00ff9d] rounded-lg p-3 text-left transition-all box-glow-action">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00ff9d]"></div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#00ff9d]/20 rounded-md text-[#00ff9d] shadow-[0_0_15px_rgba(0,255,157,0.4)]">
                   <QrCode className="w-4 h-4" />
                </div>
                <div>
                   <h4 className="font-orbitron font-bold text-sm text-[#00ff9d] uppercase tracking-widest mt-1">Check UNIT in whatt.io</h4>
                   <p className="font-rajdhani text-[10px] text-[#00ff9d]/70 uppercase tracking-wider break-all">{resolvedUnitUrl}</p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-[#00ff9d] opacity-100 shadow-sm" />
            </div>
          </button>

          <button onClick={provisionInExplorer} className="w-full relative overflow-hidden group bg-black border border-white/10 hover:border-[var(--tron-cyan)]/50 rounded-lg p-3 text-left transition-all">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[var(--tron-cyan)]/0 group-hover:bg-[var(--tron-cyan)] transition-colors"></div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[var(--tron-cyan)]/10 rounded-md text-[var(--tron-cyan)]">
                   <Activity className="w-4 h-4" />
                </div>
                <div>
                   <h4 className="font-orbitron text-sm text-gray-200 uppercase tracking-widest mt-1">Check UNIT in Explorer</h4>
                   <p className="font-rajdhani text-[10px] text-gray-500 uppercase tracking-wider">Provision Database Entry</p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-gray-600 group-hover:text-[var(--tron-cyan)] opacity-50 group-hover:opacity-100 transition-all" />
            </div>
          </button>

          <button onClick={() => window.open(resolvedUnitUrl, '_blank')} className="w-full relative overflow-hidden group bg-black border border-white/10 hover:border-[var(--tron-cyan)]/30 rounded-lg p-3 text-left transition-all">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/5 rounded-md text-gray-400 group-hover:text-[var(--tron-cyan)] transition-colors">
                   <ExternalLink className="w-4 h-4" />
                </div>
                <div>
                   <h4 className="font-orbitron text-sm text-gray-300 uppercase tracking-widest mt-1 group-hover:text-white transition-colors">OPEN LIVE EXTERNAL DPP</h4>
                   <p className="font-rajdhani text-[10px] text-gray-600 uppercase tracking-wider group-hover:text-gray-400 transition-colors">Route directly to external browser</p>
                </div>
              </div>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-3 mt-1">
             <button 
                onClick={() => {
                   if (savedAsOwned) {
                      removeItem(ownedId);
                   } else {
                      saveItem({
                         id: ownedId,
                         type: 'UNIT',
                         title: unitDpp.name,
                         url: resolvedUnitUrl,
                         baseModelUrl: url,
                         serialNumber: serialNumber,
                         image: modelImage || undefined,
                         category: 'owned',
                         savedAt: Date.now()
                      });
                   }
                }}
                className={`w-full border rounded p-3 text-center transition-all flex flex-col items-center justify-center gap-1 ${savedAsOwned ? 'bg-[#00ff9d]/20 border-[#00ff9d] text-[#00ff9d] shadow-[0_0_15px_rgba(0,255,157,0.2)]' : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20 text-gray-400 hover:text-white'}`}
             >
                {savedAsOwned ? <PackageCheck className="w-4 h-4" /> : <Package className="w-4 h-4" />}
                <span className="block font-orbitron text-[10px] uppercase tracking-widest mt-1 text-center">
                  {savedAsOwned ? 'SAVED (OWNED)' : 'MY STUFF'}
                </span>
             </button>
             <button 
                onClick={() => {
                   if (savedAsWishlist) {
                      removeItem(wishlistId);
                   } else {
                      saveItem({
                         id: wishlistId,
                         type: 'UNIT',
                         title: unitDpp.name,
                         url: resolvedUnitUrl,
                         baseModelUrl: url,
                         serialNumber: serialNumber,
                         image: modelImage || undefined,
                         category: 'wishlist',
                         savedAt: Date.now()
                      });
                   }
                }}
                className={`w-full border rounded p-3 text-center transition-all flex flex-col items-center justify-center gap-1 ${savedAsWishlist ? 'bg-brand/20 border-brand text-brand shadow-[0_0_15px_rgba(0,240,255,0.2)]' : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20 text-gray-400 hover:text-white'}`}
             >
                {savedAsWishlist ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                <span className="block font-orbitron text-[10px] uppercase tracking-widest mt-1 text-center">
                  {savedAsWishlist ? 'SAVED (WISH)' : 'WISHLIST'}
                </span>
             </button>
          </div>

        </div>
      </div>

      <div className="mt-auto pt-4 flex gap-3 z-20 bg-[#050505] border-t border-[var(--tron-cyan)]/20 shadow-[0_-10px_30px_rgba(0,0,0,0.8)]">
        <button 
          onClick={() => navigate('/scan')}
          className="w-full py-4 border border-[var(--tron-cyan)]/30 rounded-lg font-chakra font-bold text-xs text-[var(--tron-cyan)] uppercase tracking-widest hover:bg-[var(--tron-cyan)] hover:text-black transition-colors shadow-lg"
        >
          RESTART SCANNER
        </button>
      </div>
    </div>
  );
}
