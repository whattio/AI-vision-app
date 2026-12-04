import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Bookmark, ShieldCheck, Zap, HelpCircle } from 'lucide-react';
import splashBg from '../assets/ai_vision_splash.png';
import { useMyDPPs } from '../lib/useMyDPPs';
import InfoModal from '../components/InfoModal';

export default function SplashView() {
  const navigate = useNavigate();
  const { items } = useMyDPPs();
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <div className="fixed inset-0 z-[100] bg-[#030509] flex flex-col overflow-y-auto">
      {/* Background Graphic with Cyber Grid Glow */}
      <div 
        className="absolute inset-0 opacity-40 mix-blend-screen pointer-events-none"
        style={{
          backgroundImage: `url(${splashBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      {/* Dynamic Animated Gradient Mesh Orbs */}
      <div className="absolute top-10 left-1/4 w-72 h-72 bg-gradient-to-r from-[#00f0ff]/20 to-[#d946ef]/20 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-10 right-1/4 w-80 h-80 bg-gradient-to-r from-[#00ff9d]/20 to-[#fbbf24]/20 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* Main Container */}
      <div className="relative z-20 flex flex-col justify-between min-h-full max-w-lg mx-auto w-full p-6 sm:p-8">
        
        {/* Top Header Badge */}
        <div className="flex justify-between items-center pt-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/70 border border-[#00f0ff]/40 shadow-[0_0_15px_rgba(0,240,255,0.2)] backdrop-blur-md">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00ff9d] animate-ping"></span>
            <span className="font-orbitron text-[11px] text-[#00f0ff] font-bold tracking-widest uppercase">
              my.product-passports.eu
            </span>
          </div>

          <button
            onClick={() => setHelpOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00ff9d]/10 hover:bg-[#00ff9d]/20 border border-[#00ff9d]/30 hover:border-[#00ff9d] text-[#00ff9d] font-chakra text-[10px] font-bold transition-all cursor-pointer"
            title="Read Open Source Legal Mission & Guide"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>AGPLv3 Open Source</span>
          </button>
        </div>

        {/* Center Hero */}
        <div className="flex flex-col items-center text-center my-auto py-8">
          <div className="relative mb-6">
            <div className="absolute -inset-2 bg-gradient-to-r from-[#00f0ff] via-[#d946ef] to-[#00ff9d] rounded-2xl blur-lg opacity-75 animate-pulse" />
            <img 
              src="/qr-dpp-icon.png" 
              alt="App Icon" 
              className="relative w-24 h-24 object-contain rounded-2xl bg-black/60 p-2 border border-white/20 drop-shadow-2xl" 
              onError={(e) => {
                 (e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="%2300f0ff" stroke-width="1.5"><path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h6v6h-6z"/></svg>';
              }}
            />
          </div>
          
          <h1 className="font-orbitron text-3xl sm:text-4xl font-black tracking-wider mb-2 bg-gradient-to-r from-[#00f0ff] via-[#f472b6] to-[#00ff9d] bg-clip-text text-transparent uppercase">
            MY PRODUCT PASSPORTS
          </h1>
          
          <p className="font-rajdhani text-lg tracking-wide text-gray-200 uppercase font-semibold mb-2">
            Physical Carrier Lens & Personal DPP Wallet
          </p>

          <p className="font-chakra text-xs text-gray-400 max-w-sm mb-6 leading-relaxed">
            Maps existing physical identifiers (barcodes, serials, photos) to Digital Product Passports across any platform with zero vendor lock-in.
          </p>

          {/* Action Buttons */}
          <div className="w-full flex flex-col gap-3 mt-2">
            <button
              onClick={() => navigate('/scan')}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#00f0ff] via-[#00ff9d] to-[#00f0ff] hover:opacity-95 text-black font-orbitron font-black text-sm uppercase tracking-widest transition-all shadow-[0_0_25px_rgba(0,240,255,0.4)] flex items-center justify-center gap-3 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Camera className="w-5 h-5 stroke-[2.5]" />
              <span>START CAMERA SCANNER</span>
              <Zap className="w-4 h-4 fill-black" />
            </button>

            <button
              onClick={() => navigate('/mydpps')}
              className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-[#d946ef]/20 to-[#8b5cf6]/20 hover:from-[#d946ef]/30 hover:to-[#8b5cf6]/30 border border-[#d946ef]/50 text-white font-orbitron font-bold text-xs uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(217,70,239,0.25)] flex items-center justify-center gap-3 transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              <Bookmark className="w-4 h-4 text-[#d946ef]" />
              <span>OPEN MY WALLET</span>
              {items.length > 0 && (
                <span className="bg-[#d946ef] text-black font-bold font-mono text-[10px] px-2 py-0.5 rounded-full">
                  {items.length} SAVED
                </span>
              )}
            </button>

            {/* How It Works & Legal Mission Guide Trigger */}
            <button
              onClick={() => setHelpOpen(true)}
              className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-[#00f0ff]/10 border border-white/10 hover:border-[#00f0ff]/40 text-gray-300 hover:text-[#00f0ff] font-chakra text-xs font-semibold uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,0,0,0.4)]"
            >
              <HelpCircle className="w-4 h-4 text-[#00f0ff]" />
              <span>HOW MAPPING WORKS & LEGAL MISSION</span>
            </button>
          </div>
        </div>

        <InfoModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />

        {/* Bottom Playful Trust Badges */}
        <div className="flex flex-col items-center text-center gap-2 pt-4 border-t border-gray-900">
          <div className="flex flex-wrap justify-center items-center gap-2 text-[10px] font-chakra text-gray-400">
            <span className="flex items-center gap-1 bg-black/60 px-2.5 py-1 rounded-full border border-gray-800">
              🔒 Local Phone Storage (100% Private)
            </span>
            <span className="flex items-center gap-1 bg-black/60 px-2.5 py-1 rounded-full border border-cyan-500/30 text-cyan-300">
              ⚡ Zero Vendor Lock-in (Sovereign)
            </span>
          </div>

          <p className="font-chakra text-[11px] text-gray-400 mt-1">
            Created & Open Sourced by <strong className="text-white">Stefan Larsson</strong> • <a href="https://whatt.io" target="_blank" rel="noreferrer" className="text-[#00f0ff] hover:underline">whatt.io</a>
          </p>
        </div>

      </div>
    </div>
  );
}
