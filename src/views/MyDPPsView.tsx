import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMyDPPs } from '../lib/useMyDPPs';
import { 
  Bookmark, Package, ArrowRight, Trash2, Database, Hexagon, 
  ChevronLeft, ChevronRight, Link, Download, Upload, 
  ShieldCheck, Smartphone, Sparkles 
} from 'lucide-react';

export default function MyDPPsView() {
  const navigate = useNavigate();
  const { wishlist, owned, items, removeItem, exportWalletJson, importWalletJson } = useMyDPPs();
  const [activeTab, setActiveTab] = useState<'wishlist' | 'owned'>('wishlist');
  const [currentIndex, setCurrentIndex] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tabItems = activeTab === 'wishlist' ? wishlist : owned;

  // Reset index when changing tabs or if items are removed and index goes out of bounds
  useEffect(() => {
    setCurrentIndex(0);
  }, [activeTab]);

  useEffect(() => {
    if (currentIndex >= tabItems.length && tabItems.length > 0) {
      setCurrentIndex(tabItems.length - 1);
    }
  }, [tabItems.length, currentIndex]);

  const handleOpenDPP = (item: any) => {
    if (item.type === 'MODEL') {
      navigate('/model', { state: { url: item.baseModelUrl || item.url } });
    } else {
      navigate(`/SN/${item.serialNumber}`, { 
        state: { 
          url: item.baseModelUrl, 
          serialNumber: item.serialNumber,
          unitDpp: { 
            name: item.title, 
            unitDetails: { status: 'ACTIVE_DIGITAL_TWIN' } 
          } 
        } 
      });
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = importWalletJson(content);
        if (res.success) {
          alert(`Successfully imported ${res.count} passports into your local wallet!`);
        } else {
          alert(`Import failed: ${res.error}`);
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Temporarily removed: Magic Mirror beam/add handler (previously hardcoded to Vellinge mirror.whattio.me;
  // will be re-enabled once multi-mirror selection is added).

  const nextCard = () => {
    if (currentIndex < tabItems.length - 1) setCurrentIndex(prev => prev + 1);
  };

  const prevCard = () => {
    if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
  };

  // Touch Swipe Logic
  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX;

    if (diff > 50) {
      nextCard(); // Swiped left
    } else if (diff < -50) {
      prevCard(); // Swiped right
    }
    touchStartX.current = null;
  };

  return (
    <div className="flex-1 flex flex-col p-4 animate-in fade-in slide-in-from-bottom-4 duration-300 overflow-hidden relative">
      {/* Header with Title and Sovereign Storage Pill */}
      <div className="text-center mb-4 pt-1 z-20 relative">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500/10 via-fuchsia-500/10 to-emerald-500/10 border border-cyan-500/30 text-[10px] font-chakra tracking-widest text-cyan-300 mb-2 shadow-[0_0_15px_rgba(0,240,255,0.15)]">
          <Smartphone className="w-3 h-3 text-cyan-400" />
          <span>100% LOCAL PHONE STORAGE</span>
          <span className="text-gray-500">•</span>
          <span className="text-emerald-400">ZERO TRACKING</span>
        </div>
        <h2 className="font-orbitron text-xl bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-emerald-400 bg-clip-text text-transparent uppercase tracking-widest font-black">
          My DPP Wallet
        </h2>
        <p className="font-rajdhani text-xs text-gray-400 mt-0.5">
          Sovereign offline vault for all your collected digital product passports
        </p>
      </div>

      {/* Sovereign Privacy & Backup Banner */}
      <div className="mb-4 z-20 relative">
        <div className="bg-[#080d14]/90 backdrop-blur-md rounded-xl p-2.5 border border-cyan-500/20 shadow-[0_0_20px_rgba(0,240,255,0.06)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-rajdhani text-gray-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="truncate">
              Saved strictly on device ({items.length} total)
            </span>
          </div>
          
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={exportWalletJson}
              disabled={items.length === 0}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 text-[11px] font-chakra tracking-wider transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              title="Download JSON backup"
            >
              <Download className="w-3 h-3" />
              <span>BACKUP</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-500/40 text-fuchsia-300 text-[11px] font-chakra tracking-wider transition-all"
              title="Restore from JSON backup"
            >
              <Upload className="w-3 h-3" />
              <span>RESTORE</span>
            </button>
            <input 
              ref={fileInputRef} 
              type="file" 
              accept=".json" 
              onChange={handleFileImport} 
              className="hidden" 
            />
          </div>
        </div>
      </div>

      {/* Playful Colorful Tabs */}
      <div className="flex bg-[#050505]/80 backdrop-blur-md p-1.5 rounded-xl border border-white/10 mb-4 z-20 relative shadow-[0_0_25px_rgba(0,240,255,0.06)]">
        <button 
          onClick={() => setActiveTab('wishlist')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 font-chakra text-xs tracking-widest rounded-lg transition-all duration-300 ${
            activeTab === 'wishlist' 
              ? 'bg-gradient-to-r from-fuchsia-600/30 to-pink-600/30 text-fuchsia-300 border border-fuchsia-500/50 shadow-[0_0_20px_rgba(255,0,127,0.3)] font-bold' 
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${activeTab === 'wishlist' ? 'text-fuchsia-400' : 'text-gray-500'}`} />
          WISHLIST ({wishlist.length})
        </button>
        <button 
          onClick={() => setActiveTab('owned')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 font-chakra text-xs tracking-widest rounded-lg transition-all duration-300 ${
            activeTab === 'owned' 
              ? 'bg-gradient-to-r from-emerald-600/30 to-cyan-600/30 text-emerald-300 border border-emerald-500/50 shadow-[0_0_20px_rgba(0,255,157,0.3)] font-bold' 
              : 'text-gray-400 hover:text-gray-200'
          }`}
        >
          <Package className={`w-4 h-4 ${activeTab === 'owned' ? 'text-emerald-400' : 'text-gray-500'}`} />
          MY STUFF ({owned.length})
        </button>
      </div>

      {/* 3D Card Area */}
      <div 
        className="flex-1 relative flex items-center justify-center perspective-[1200px]"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {tabItems.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 border border-dashed border-gray-800 rounded-2xl bg-[#050505]/60 backdrop-blur-md z-10 m-2 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
            {activeTab === 'wishlist' ? (
              <div className="w-16 h-16 rounded-2xl bg-fuchsia-500/10 border border-fuchsia-500/30 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(255,0,127,0.2)]">
                <Bookmark className="w-8 h-8 text-fuchsia-400 animate-pulse" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(0,255,157,0.2)]">
                <Package className="w-8 h-8 text-emerald-400 animate-pulse" />
              </div>
            )}
            <p className="font-orbitron text-gray-300 text-base tracking-widest mb-1.5">
              NO {activeTab === 'wishlist' ? 'WISHLIST' : 'OWNED'} ITEMS YET
            </p>
            <p className="font-rajdhani text-sm text-gray-500 max-w-xs mb-5">
              Scan product tags, QR codes, or barcodes to collect Digital Product Passports directly into your offline phone wallet.
            </p>
            <button
              onClick={() => navigate('/scan')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-black font-orbitron text-xs font-black tracking-widest shadow-[0_0_25px_rgba(0,240,255,0.4)] hover:brightness-110 active:scale-95 transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              SCAN NEW PRODUCT
            </button>
          </div>
        ) : (
          <div className="relative w-full max-w-sm aspect-[3/4]" style={{ transformStyle: 'preserve-3d' }}>
            {tabItems.map((item, index) => {
              const relativeIndex = index - currentIndex;
              const isCenter = relativeIndex === 0;
              const isVisible = Math.abs(relativeIndex) <= 2;

              if (!isVisible) return null;

              let translateX = relativeIndex * 60;
              let scale = 1 - Math.abs(relativeIndex) * 0.15;
              let rotateY = relativeIndex * -15;
              let zIndex = 10 - Math.abs(relativeIndex);
              let opacity = 1 - Math.abs(relativeIndex) * 0.4;
              
              const isWishlist = activeTab === 'wishlist';
              const themeColor = isWishlist ? '#ff007f' : '#00ff9d';
              const themeBorderClass = isWishlist 
                ? 'border-fuchsia-500/50 shadow-[0_0_40px_rgba(255,0,127,0.2)]' 
                : 'border-emerald-500/50 shadow-[0_0_40px_rgba(0,255,157,0.2)]';
              const isUnresolved = item.url === 'https://whatt.io/p/demo-model' || item.baseModelUrl === 'https://whatt.io/p/demo-model';
              
              return (
                <div 
                  key={item.id}
                  className={`absolute inset-0 transition-all duration-500 ease-out group rounded-2xl overflow-hidden bg-[#070b10] border ${themeBorderClass}`}
                  style={{
                    transform: `translateX(${translateX}%) scale(${scale}) rotateY(${rotateY}deg) translateZ(${isCenter ? '50px' : '-100px'})`,
                    zIndex,
                    opacity,
                    pointerEvents: isCenter ? 'auto' : 'none'
                  }}
                >
                  {/* Glowing Backdrop Behind Image */}
                  {isCenter && (
                    <div 
                      className="absolute inset-0 opacity-25 bg-gradient-to-tr from-transparent z-0" 
                      style={{ backgroundImage: `radial-gradient(circle at center, ${themeColor} 0%, transparent 70%)` }}
                    />
                  )}

                  {/* Full Card Image Layer */}
                  {item.image ? (
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="absolute inset-0 w-full h-full object-cover scale-105 opacity-90 mix-blend-screen drop-shadow-2xl transition-transform duration-1000 ease-out group-hover:scale-115 z-0" 
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center opacity-25 z-0">
                      {item.type === 'MODEL' ? (
                        <Database className="w-24 h-24" style={{ color: themeColor }} />
                      ) : (
                        <Hexagon className="w-24 h-24" style={{ color: themeColor }} />
                      )}
                    </div>
                  )}

                  {/* Top Bar Actions */}
                  <div className="absolute top-4 right-4 z-20">
                    <button 
                      onClick={(e) => { e.stopPropagation(); removeItem(item.id); }} 
                      className="bg-black/60 backdrop-blur-xl p-2.5 rounded-full border border-white/10 text-gray-400 hover:text-[#ff003c] hover:border-[#ff003c]/60 transition-colors shadow-lg active:scale-90"
                      title="Remove from local wallet"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Bottom Glass Content Area */}
                  <div className="absolute inset-x-0 bottom-0 flex flex-col p-5 bg-gradient-to-t from-black via-black/80 to-transparent backdrop-blur-xl border-t border-white/10 z-10 shadow-[0_-15px_40px_rgba(0,0,0,0.8)]">
                    <div className="flex items-center gap-2 mb-2">
                      <span 
                        className="px-2 py-0.5 rounded font-chakra text-[10px] tracking-widest uppercase border shadow-sm font-semibold"
                        style={{
                          backgroundColor: isWishlist ? 'rgba(255,0,127,0.15)' : 'rgba(0,255,157,0.15)',
                          borderColor: isWishlist ? 'rgba(255,0,127,0.4)' : 'rgba(0,255,157,0.4)',
                          color: isWishlist ? '#ff80bf' : '#7affc7',
                        }}
                      >
                        {item.type}
                      </span>
                      {item.type === 'UNIT' && item.serialNumber && (
                        <span className="font-chakra text-[10px] uppercase tracking-widest opacity-90 drop-shadow-md" style={{ color: themeColor }}>
                          S/N: {item.serialNumber}
                        </span>
                      )}
                      <span className="ml-auto text-[10px] font-chakra text-gray-400">
                        {item.savedAt ? new Date(item.savedAt).toLocaleDateString() : ''}
                      </span>
                    </div>
                    
                    <h3 className="font-inter font-bold text-lg text-white leading-tight mb-1 line-clamp-2 drop-shadow-md">
                      {item.title}
                    </h3>
                    <p className="font-rajdhani text-sm text-gray-300 truncate drop-shadow-md">
                      {item.company || 'Autonomous DPP'}
                    </p>
                    
                    {/* Action Button */}
                    {isUnresolved ? (
                      <button 
                        onClick={(e) => { e.stopPropagation(); navigate('/scan'); }}
                        className="w-full mt-4 py-3.5 flex items-center justify-center gap-2 border text-xs font-orbitron font-bold tracking-widest rounded-xl transition-all shadow-lg hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                        style={{ 
                          borderColor: `rgba(255,255,255,0.3)`, 
                          color: '#fff',
                          background: `rgba(255,255,255,0.08)`,
                          backdropFilter: 'blur(8px)'
                        }}
                      >
                        <Link className="w-4 h-4" /> RESOLVE & LINK DPP
                      </button>
                    ) : (
                      <div className="flex flex-col gap-2 mt-4">
                        <button 
                          onClick={() => handleOpenDPP(item)}
                          className="w-full py-3 flex items-center justify-center gap-2 border text-xs font-orbitron font-bold tracking-widest rounded-xl transition-all shadow-lg active:scale-[0.98]"
                          style={{ 
                            borderColor: `${themeColor}70`, 
                            color: themeColor,
                            background: `${themeColor}20`,
                            boxShadow: isCenter ? `0 0 25px ${themeColor}30` : 'none',
                          }}
                        >
                          OPEN PASSPORT <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Carousel Navigation Arrows */}
        {tabItems.length > 1 && (
          <>
            <button 
              onClick={prevCard} 
              disabled={currentIndex === 0}
              className={`absolute left-2 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 transition-all ${
                currentIndex === 0 ? 'opacity-20 cursor-not-allowed' : 'opacity-80 hover:opacity-100 hover:border-cyan-500 hover:bg-cyan-500/20 active:scale-95'
              }`}
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>
            <button 
              onClick={nextCard} 
              disabled={currentIndex === tabItems.length - 1}
              className={`absolute right-2 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 transition-all ${
                currentIndex === tabItems.length - 1 ? 'opacity-20 cursor-not-allowed' : 'opacity-80 hover:opacity-100 hover:border-cyan-500 hover:bg-cyan-500/20 active:scale-95'
              }`}
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
          </>
        )}
      </div>

      {/* Pagination Dots */}
      {tabItems.length > 0 && (
        <div className="flex items-center justify-center gap-1.5 mt-4 pb-1 z-20 relative">
          {tabItems.map((_, i) => (
            <button 
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${i === currentIndex ? 'w-6' : 'w-1.5 opacity-30 hover:opacity-60'}`}
              style={{ backgroundColor: activeTab === 'wishlist' ? '#ff007f' : '#00ff9d' }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

