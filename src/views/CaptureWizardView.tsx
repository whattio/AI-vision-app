import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import QrScannerStep from './wizard/QrScannerStep';
import OcrScannerStep from './wizard/OcrScannerStep';
import VisualAiStep from './wizard/VisualAiStep';
import { DataLake } from '../lib/DataLake';
import InfoModal from '../components/InfoModal';
import { Camera, Eye, QrCode, Database, Hexagon, RefreshCcw, Barcode, ScanLine, ShieldCheck, HelpCircle, Layers, Scale } from 'lucide-react';


export interface ScanPayload {
  extractedValue: string;
  imageSrc?: string;
  isUnit?: boolean;
  raw?: any;
  publicData?: any;
}

export default function CaptureWizardView() {
  const location = useLocation();
  const navigate = useNavigate();
  const initialStep = location.state?.step || 0;
  const initialUrl = location.state?.url;
  const initialModelData = location.state?.modelData;
  const [step, setStep] = useState<number>(initialStep);


  const [sensorData, setSensorData] = useState<Record<number, ScanPayload>>({});

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [infoModalTab, setInfoModalTab] = useState<'mapping' | 'legal' | 'sensors' | 'ecosystem'>('mapping');

  const handleTabClick = (newStep: number) => {
    if (step === newStep) return;
    setIsTransitioning(true);
    setStep(newStep);
    setTimeout(() => {
      setIsTransitioning(false);
    }, 400); // 400ms camera cooldown period
  };

  const stepsInfo = [
    { 
      num: 1, 
      label: 'QR', 
      desc: 'Scan any QR Code', 
      Icon: QrCode, 
      image: '/images/sensors/qr.jpg', 
      color: 'border-[#00f0ff]', 
      accentColor: 'text-[#00f0ff]',
      borderHover: 'hover:border-[#00f0ff]/70',
      glow: 'shadow-[0_0_20px_rgba(0,240,255,0.25)] group-hover:shadow-[0_0_30px_rgba(0,240,255,0.45)]',
      bg: 'bg-[#00f0ff]' 
    },
    { 
      num: 2, 
      label: 'Serial', 
      desc: 'Text Recognition', 
      Icon: Camera, 
      image: '/images/sensors/serial.jpg', 
      color: 'border-[#00ff9d]', 
      accentColor: 'text-[#00ff9d]',
      borderHover: 'hover:border-[#00ff9d]/70',
      glow: 'shadow-[0_0_20px_rgba(0,255,157,0.25)] group-hover:shadow-[0_0_30px_rgba(0,255,157,0.45)]',
      bg: 'bg-[#00ff9d]' 
    },
    { 
      num: 3, 
      label: 'AI', 
      desc: 'AI Vision product image', 
      Icon: Eye, 
      image: '/images/sensors/ai.jpg', 
      color: 'border-amber-400', 
      accentColor: 'text-amber-400',
      borderHover: 'hover:border-amber-400/70',
      glow: 'shadow-[0_0_20px_rgba(251,191,36,0.25)] group-hover:shadow-[0_0_30px_rgba(251,191,36,0.45)]',
      bg: 'bg-amber-400' 
    },
    { 
      num: 4, 
      label: 'GTIN', 
      desc: 'Barcode / Numbers', 
      Icon: Barcode, 
      image: '/images/sensors/gtin.jpg', 
      color: 'border-purple-400', 
      accentColor: 'text-purple-400',
      borderHover: 'hover:border-purple-400/70',
      glow: 'shadow-[0_0_20px_rgba(168,85,247,0.25)] group-hover:shadow-[0_0_30px_rgba(168,85,247,0.45)]',
      bg: 'bg-purple-400' 
    },
    { 
      num: 5, 
      label: 'ASIN', 
      desc: 'FNSKU / Amazon ID', 
      Icon: ScanLine, 
      image: '/images/sensors/asin.jpg', 
      color: 'border-rose-500', 
      accentColor: 'text-rose-400',
      borderHover: 'hover:border-rose-500/70',
      glow: 'shadow-[0_0_20px_rgba(244,63,94,0.25)] group-hover:shadow-[0_0_30px_rgba(244,63,94,0.45)]',
      bg: 'bg-rose-500' 
    }
  ];

  const hasAnyData = Object.keys(sensorData).length > 0;
  const showReset = hasAnyData || !!initialUrl || !!initialModelData;

  const handleHardReset = () => {
    setSensorData({});
    navigate('.', { replace: true, state: {} });
  };

  const canResolveModel = !!sensorData[1] || !!sensorData[3] || !!sensorData[4] || !!sensorData[5] || !!initialModelData;
  const canResolveUnit = !!sensorData[1]?.isUnit || !!sensorData[2] || !!sensorData[7];

  const navigateModel = (state: any) => {
    navigate('/model', { state });
  };

  const handleResolveModel = async () => {
    setIsTransitioning(true);
    let finalUrl = 'https://whatt.io/p/demo-model';
    let publicData = undefined;

    let learnedAnchorUrl: string | null = null;
    let qrUrl: string | null = null;

    // 1. Identify QR Ground Truth
    if (sensorData[1] && !sensorData[1].isUnit) {
       const scannedVal = sensorData[1].raw || sensorData[1].extractedValue;
       if (scannedVal.startsWith('http') && !scannedVal.includes('/p/sku-')) {
          qrUrl = scannedVal;
       }
    }

    // 2. If no QR, try to resolve from DataLake
    if (!qrUrl) {
      if (sensorData[4]) {
        const rawGtin = sensorData[4].publicData?.sku || sensorData[4].extractedValue;
        if (rawGtin) learnedAnchorUrl = await DataLake.resolveIdentifierAsync('GTIN', rawGtin);
      }
      if (!learnedAnchorUrl && sensorData[7]?.publicData?.name) {
        const sysName = sensorData[7].publicData.name;
        learnedAnchorUrl = await DataLake.resolveIdentifierAsync('AI_INFERENCE', sysName);
      }
      if (!learnedAnchorUrl && sensorData[5]) {
        const rawAsin = sensorData[5].extractedValue;
        if (rawAsin) learnedAnchorUrl = await DataLake.resolveIdentifierAsync('ASIN', rawAsin);
      }
      if (!learnedAnchorUrl && sensorData[3]?.raw?.sku && sensorData[3].raw.sku !== 'N/A') {
        learnedAnchorUrl = await DataLake.resolveIdentifierAsync('GTIN', sensorData[3].raw.sku);
      }
      if (!learnedAnchorUrl && sensorData[3]) {
        const aiData = sensorData[3].raw;
        if (aiData && aiData.brand && aiData.name && aiData.name !== 'Unknown Product') {
          const rawAi = `${aiData.brand} | ${aiData.name}`;
          learnedAnchorUrl = await DataLake.resolveIdentifierAsync('AI_INFERENCE', rawAi);
        }
      }
    }

    // The True Anchor is the QR URL, or the Learned URL if no QR.
    const activeAnchorUrl = qrUrl || learnedAnchorUrl;

    // 3. Supervised Learning: Link all active sensors to the Active Anchor
    if (activeAnchorUrl) {
      if (sensorData[4]) {
        const rawGtin = sensorData[4].publicData?.sku || sensorData[4].extractedValue;
        if (rawGtin) DataLake.linkAliasToAnchor('GTIN', rawGtin, activeAnchorUrl);
      }
      if (sensorData[7]?.publicData?.name) {
        const sysName = sensorData[7].publicData.name;
        DataLake.linkAliasToAnchor('AI_INFERENCE', sysName, activeAnchorUrl);
      }
      if (sensorData[5]) {
        const rawAsin = sensorData[5].extractedValue;
        if (rawAsin) DataLake.linkAliasToAnchor('ASIN', rawAsin, activeAnchorUrl);
      }
      if (sensorData[3]) {
        const aiData = sensorData[3].raw;
        if (aiData && aiData.brand && aiData.name && aiData.name !== 'Unknown Product') {
          const rawAi = `${aiData.brand} | ${aiData.name}`;
          DataLake.linkAliasToAnchor('AI_INFERENCE', rawAi, activeAnchorUrl);
        }
        if (aiData?.sku && aiData.sku !== 'N/A') {
          DataLake.linkAliasToAnchor('GTIN', aiData.sku, activeAnchorUrl);
        }
      }
    }

    // 4. Determine final routing properties
    if (activeAnchorUrl) {
       finalUrl = activeAnchorUrl;
       
       // If it was a QR code external link, we need the publicData fallback
       if (qrUrl) {
          let hostname = 'Unknown Domain';
          let sku = 'External Link';
          try {
             const parsed = new URL(qrUrl);
             hostname = parsed.hostname;
             const segments = parsed.pathname.split('/').filter(Boolean);
             if (segments.length > 0) sku = segments[segments.length - 1];
          } catch(e) {}
          publicData = { sku: sku, name: `Scanned External DPP`, company: hostname };
       }
    } else {
       // Fallbacks if absolutely no anchor was found or learned
       if (sensorData[4]) { finalUrl = sensorData[4].raw || sensorData[4].extractedValue; publicData = sensorData[4].publicData; }
       else if (sensorData[5]) { finalUrl = sensorData[5].raw || sensorData[5].extractedValue; publicData = sensorData[5].publicData; }
       else if (sensorData[3]) { 
           finalUrl = sensorData[3].raw?.url || sensorData[3].extractedValue || 'https://whatt.io/p/demo-model';
       }
       else if (initialUrl && !sensorData[1] && !sensorData[3] && !sensorData[4] && !sensorData[5]) finalUrl = initialUrl;
    }
    
    // Inject AI image into Shadow DPP if available
    if (sensorData[3]) {
       if (!publicData) publicData = { name: 'Unknown Model', company: 'Unknown Brand', sku: 'N/A' };
       
       if (sensorData[3].imageSrc) {
          publicData.image = sensorData[3].imageSrc;
       }
       // Also update the brand if AI was more confident
       if (sensorData[3].extractedValue && sensorData[3].extractedValue !== 'Unknown') {
          publicData.company = sensorData[3].extractedValue;
       }
       // Ensure AI's guessed product name is preserved even if GTIN/ID was scanned
       if (sensorData[3].raw?.name && sensorData[3].raw?.name !== 'Unknown Product') {
          publicData.name = sensorData[3].raw.name;
       }
    }

    navigateModel({ url: finalUrl, publicData });
  };

  let modelCertainty = 0;
  if (initialModelData || sensorData[1]) modelCertainty = 100;
  else {
     let points = 0;
     if (sensorData[3]) points += 60; // AI
     if (sensorData[4]) points += 80; // GTIN
     if (sensorData[5]) points += 80; // ASIN
     modelCertainty = Math.min(100, points);
  }

  let unitCertainty = 0;
  if (sensorData[1]?.isUnit) unitCertainty = 100;
  else {
     let points = 0;
     if (sensorData[2]) points += 95; // OCR
     unitCertainty = Math.min(100, points);
  }

  const handleResolveUnit = async () => {
    let serial = 'UNKNOWN';
    
    // Transitive Learning Memory Check
    let anchorUrl: string | null = null;
    if (sensorData[1] && !sensorData[1].isUnit) {
       const scannedVal = sensorData[1].raw || sensorData[1].extractedValue;
       if (scannedVal.startsWith('http') && !scannedVal.includes('/p/sku-')) {
          anchorUrl = scannedVal;
       }
    }
    
    if (!anchorUrl) {
      if (sensorData[4]) {
        const rawGtin = sensorData[4].publicData?.sku || sensorData[4].extractedValue;
        if (rawGtin) anchorUrl = await DataLake.resolveIdentifierAsync('GTIN', rawGtin);
      }
      if (!anchorUrl && sensorData[7]?.publicData?.name) {
        const sysName = sensorData[7].publicData.name;
        anchorUrl = await DataLake.resolveIdentifierAsync('AI_INFERENCE', sysName);
      }
      if (!anchorUrl && sensorData[3]?.raw?.sku && sensorData[3].raw.sku !== 'N/A') {
        anchorUrl = await DataLake.resolveIdentifierAsync('GTIN', sensorData[3].raw.sku);
      }
      if (!anchorUrl && sensorData[5]) {
        const rawAsin = sensorData[5].extractedValue;
        if (rawAsin) anchorUrl = await DataLake.resolveIdentifierAsync('ASIN', rawAsin);
      }
      if (!anchorUrl && sensorData[3]) {
        const aiData = sensorData[3].raw;
        if (aiData && aiData.brand && aiData.name && aiData.name !== 'Unknown Product') {
          const rawAi = `${aiData.brand} | ${aiData.name}`;
          anchorUrl = await DataLake.resolveIdentifierAsync('AI_INFERENCE', rawAi);
        }
      }
    }

    let url = anchorUrl || initialUrl || (sensorData[1] && !sensorData[1].isUnit ? sensorData[1].extractedValue : 'https://whatt.io/p/demo-model');
    
    if (sensorData[2]) serial = sensorData[2].extractedValue;
    else if (sensorData[7]) serial = sensorData[7].extractedValue;
    else if (sensorData[1]?.isUnit) serial = sensorData[1].extractedValue;
    
    const unitDpp = {
      isUnitDpp: true,
      name: initialModelData?.name || "Scanned Product",
      unitDetails: {
        serialNumber: serial,
        parentModelUrl: url,
        createdAt: new Date().toISOString(),
        verifiedVia: 'SENSOR_FUSION_SUITE',
        status: 'ACTIVE_DIGITAL_TWIN'
      }
    };
    navigate(`/SN/${serial}`, { state: { url: url, unitDpp, serialNumber: serial } });
  };

  return (
    <div className="flex-1 flex flex-col bg-black h-full">
      {/* TRON Progress Tracker */}
      <div className="pt-2 px-4 pb-2 border-b border-gray-800 bg-[#050505] flex items-center justify-between z-10 sticky top-14 shadow-md shadow-brand/5">
        {stepsInfo.map((s, i) => {
          const hasData = !!sensorData[s.num];
          return (
          <div key={s.num} className="flex items-center flex-1">
            <button 
              onClick={() => handleTabClick(s.num)}
              className={`flex flex-col items-center justify-center flex-1 transition-all ${step === s.num ? 'opacity-100 scale-110' : (hasData ? 'opacity-90' : 'opacity-40 hover:opacity-70')}`}
            >
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${step === s.num ? s.color + ' bg-white/5 shadow-[0_0_10px_rgba(255,255,255,0.1)]' : (hasData ? s.color + ' ' + s.bg + ' text-black' : 'border-gray-500')}`}>
                <s.Icon className="w-4 h-4" />
              </div>
              <span className={`font-chakra text-[9px] mt-1 tracking-widest ${step === s.num || hasData ? 'text-white' : 'text-gray-500'}`}>{s.label}</span>
            </button>
            {i < stepsInfo.length - 1 && (
              <div className={`h-[2px] flex-1 ${step > s.num ? 'bg-brand/50' : 'bg-gray-800'}`}></div>
            )}
          </div>
        )})}
      </div>

      {/* Active Step Content */}
      <div className="flex-1 flex flex-col relative overflow-hidden bg-background">
        {isTransitioning ? (
           <div className="flex-1 flex items-center justify-center">
             <div className="w-8 h-8 border-2 border-brand/30 border-t-brand rounded-full animate-spin"></div>
           </div>
        ) : (
          <>
            {step === 0 && (
              <div className="flex-1 flex flex-col p-4 overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center mb-4 pt-2 relative">
                  <h2 className="font-orbitron text-xl text-brand text-glow uppercase tracking-widest">Sensor Suite</h2>
                  <p className="font-rajdhani text-sm text-gray-400 mt-1 flex items-center justify-center gap-1.5">
                    Select extraction method
                    <button 
                      onClick={() => {
                        setInfoModalTab('sensors');
                        setInfoModalOpen(true);
                      }} 
                      className="inline-flex items-center gap-1 text-[#00f0ff] hover:text-[#00ff9d] transition-colors bg-[#00f0ff]/10 hover:bg-[#00ff9d]/10 px-2.5 py-0.5 rounded text-[10px] uppercase font-chakra tracking-wider border border-[#00f0ff]/20 hover:border-[#00ff9d]/20 ml-1.5 cursor-pointer shadow-[0_0_10px_rgba(0,240,255,0.1)]"
                    >
                      <HelpCircle className="w-3 h-3" /> Info / Spec
                    </button>
                  </p>
                </div>

                {/* Cybernetic Explanatory & Legal Mission Banner */}
                <div className="mb-5 p-3.5 sm:p-4 rounded-xl bg-gradient-to-r from-[#00f0ff]/10 via-[#07090f] to-[#00ff9d]/10 border border-[#00f0ff]/30 shadow-[0_0_20px_rgba(0,240,255,0.08)] text-left">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-[#00f0ff]/15 text-[#00f0ff] shrink-0 mt-0.5 border border-[#00f0ff]/30">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-orbitron text-[11px] sm:text-xs font-bold text-white uppercase tracking-wider">
                          Universal Carrier Resolver • Zero Vendor Lock-in
                        </span>
                        <span className="font-chakra text-[9px] font-bold px-2 py-0.5 rounded-full bg-[#00ff9d]/10 border border-[#00ff9d]/30 text-[#00ff9d]">
                          EU ESPR & EN COMPLIANT
                        </span>
                      </div>
                      <p className="font-rajdhani text-xs sm:text-sm text-gray-300 mt-1.5 leading-relaxed">
                        This tool <strong className="text-white">maps existing identifiers</strong> (retail barcodes, chassis serials, visual photos) to Digital Product Passports across <span className="text-[#00f0ff] font-semibold">ANY platform</span>. It does <span className="underline decoration-[#00f0ff]/40">not replace</span> official DPP tags, but ensures circularity data remains reachable if the original QR/NFC tag is missing, damaged, or unprinted.
                      </p>
                      <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                        <button
                          onClick={() => {
                            setInfoModalTab('mapping');
                            setInfoModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-md bg-[#00f0ff]/15 hover:bg-[#00f0ff]/30 border border-[#00f0ff]/40 text-[#00f0ff] hover:text-white font-chakra text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <HelpCircle className="w-3 h-3" />
                          <span>HOW MAPPING WORKS</span>
                        </button>
                        <button
                          onClick={() => {
                            setInfoModalTab('legal');
                            setInfoModalOpen(true);
                          }}
                          className="px-2.5 py-1 rounded-md bg-[#00ff9d]/15 hover:bg-[#00ff9d]/30 border border-[#00ff9d]/40 text-[#00ff9d] hover:text-white font-chakra text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Scale className="w-3 h-3" />
                          <span>WHY FREE / ZERO LOCK-IN (ESPR)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {showReset && (
                   <div className="absolute top-2 right-4 z-20">
                     <button onClick={handleHardReset} className="flex items-center gap-1.5 font-chakra tracking-widest text-[#ff003c]/80 hover:text-[#ff003c] transition-colors border border-[#ff003c]/30 hover:bg-[#ff003c]/10 bg-[#050505] rounded px-3 py-1.5 text-[9px] uppercase shadow-[0_0_15px_rgba(255,0,60,0.1)] hover:shadow-[0_0_20px_rgba(255,0,60,0.3)]">
                       <RefreshCcw className="w-3 h-3" /> RESTART SENSOR CYCLE
                     </button>
                   </div>
                )}

                 {initialModelData && (
                   <div className="mb-6 p-4 bg-[#0a0a0a] border border-[#00f0ff]/30 rounded shadow-[0_0_15px_rgba(0,240,255,0.1)] relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-[#00f0ff]"></div>
                      <span className="block font-chakra text-[10px] text-[#00f0ff] uppercase tracking-widest mb-1">Target Model Locked</span>
                      <h3 className="font-inter font-bold text-gray-100">{initialModelData.name}</h3>
                      <p className="font-rajdhani text-xs text-gray-400">{initialModelData.sku}</p>
                   </div>
                 )}

                 {sensorData[7]?.publicData?.isSmartParsed && (
                   <div className="mb-6 p-4 bg-[#050505] border border-[#00ff9d]/30 hover:border-[#00ff9d]/50 rounded-xl shadow-[0_0_20px_rgba(0,255,157,0.15)] relative overflow-hidden transition-all duration-300 animate-in fade-in slide-in-from-top-4">
                     <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-[#00ff9d] to-[#00f0ff]"></div>
                     <div className="flex items-center gap-2 mb-3">
                       <div className="w-5 h-5 rounded-full bg-[#00ff9d]/10 flex items-center justify-center text-[#00ff9d] border border-[#00ff9d]/30 shadow-[0_0_8px_rgba(0,255,157,0.3)] animate-pulse">
                         <Hexagon className="w-3 h-3" />
                       </div>
                       <span className="font-orbitron text-[10px] text-[#00ff9d] uppercase tracking-widest font-bold">
                         {sensorData[7]?.publicData?.lot ? 'GS1 Digital Link Lot Scanned' : 'Smart Technical Label Scanned'}
                       </span>
                     </div>

                     <div className="grid grid-cols-3 gap-2 bg-black/40 border border-white/5 rounded-lg p-3">
                       <div>
                         <span className="block font-chakra text-[8px] text-gray-500 uppercase tracking-wider">Product Name</span>
                         <span className="block font-inter text-xs text-white font-semibold truncate mt-0.5">
                           {sensorData[7].publicData.name || 'Unknown'}
                         </span>
                       </div>
                       <div>
                         <span className="block font-chakra text-[8px] text-gray-500 uppercase tracking-wider">Model SKU (ArtNr)</span>
                         <span className="block font-inter text-xs text-[#00f0ff] font-bold truncate mt-0.5">
                           {sensorData[7].publicData.sku || 'N/A'}
                         </span>
                       </div>
                       <div>
                         <span className="block font-chakra text-[8px] text-gray-500 uppercase tracking-wider">
                           {sensorData[7]?.publicData?.lot ? 'Unit Batch / Lot ID' : 'Unit MAC Address'}
                         </span>
                         <span className="block font-orbitron text-[10px] text-[#00ff9d] font-bold truncate mt-0.5">
                           {sensorData[7].extractedValue}
                         </span>
                       </div>
                     </div>

                     <div className="mt-3 flex items-center justify-between text-[9px] font-chakra text-gray-400">
                       <span className="flex items-center gap-1 text-[#00ff9d]/80">
                         <ShieldCheck className="w-3.5 h-3.5" />
                         Automapped Unit & Model sensors successfully
                       </span>
                       <span className="text-gray-500">100% Heuristic Match</span>
                     </div>
                   </div>
                 )}

                 {sensorData[3]?.raw?.sku && sensorData[3].raw.sku !== 'N/A' && (
                   <div className="mb-6 p-4 bg-[#050505] border border-amber-500/30 hover:border-amber-500/50 rounded-xl shadow-[0_0_20px_rgba(245,158,11,0.15)] relative overflow-hidden transition-all duration-300 animate-in fade-in slide-in-from-top-4">
                     <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-amber-400 to-[#00f0ff]"></div>
                     <div className="flex items-center gap-2 mb-3">
                       <div className="w-5 h-5 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400 border border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.3)] animate-pulse">
                         <Eye className="w-3.5 h-3.5" />
                       </div>
                       <span className="font-orbitron text-[10px] text-amber-400 uppercase tracking-widest font-bold">AI Vision Product Harvested</span>
                     </div>

                     <div className="grid grid-cols-3 gap-2 bg-black/40 border border-white/5 rounded-lg p-3">
                       <div>
                         <span className="block font-chakra text-[8px] text-gray-500 uppercase tracking-wider">Product / Brand</span>
                         <span className="block font-inter text-xs text-white font-semibold truncate mt-0.5">
                           {sensorData[3].raw.brand || 'Unknown'} - {sensorData[3].raw.name || 'Product'}
                         </span>
                       </div>
                       <div>
                         <span className="block font-chakra text-[8px] text-gray-500 uppercase tracking-wider">Model SKU (ArtNo)</span>
                         <span className="block font-inter text-xs text-amber-400 font-bold truncate mt-0.5">
                           {sensorData[3].raw.sku}
                         </span>
                       </div>
                       <div>
                         <span className="block font-chakra text-[8px] text-gray-500 uppercase tracking-wider">AI Confidence</span>
                         <span className="block font-orbitron text-[10px] text-[#00ff9d] font-bold truncate mt-0.5">
                           {sensorData[3].raw.confidence}
                         </span>
                       </div>
                     </div>

                     <div className="mt-3 flex items-center justify-between text-[9px] font-chakra text-gray-400">
                       <span className="flex items-center gap-1 text-amber-400/80">
                         <ShieldCheck className="w-3.5 h-3.5" />
                         AI Vision automatically matched product identity in datalake
                       </span>
                       <span className="text-gray-500">Multimodal Neural Match</span>
                     </div>
                   </div>
                 )}

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 flex-1 pb-6 relative z-10">
                   {stepsInfo.map(s => {
                     const data = sensorData[s.num];
                     return (
                     <button 
                       key={s.num}
                       onClick={() => handleTabClick(s.num)}
                       className={`relative group overflow-hidden bg-[#07090e]/90 border border-gray-800/90 rounded-2xl p-4 flex flex-col items-center justify-between gap-3 transition-all duration-300 hover:bg-[#0c101a] ${s.borderHover} ${s.num === 5 ? 'col-span-2 md:col-span-1 max-w-[280px] md:max-w-none mx-auto w-full' : ''}`}
                     >
                        {/* Ambient neon back-glow */}
                        <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full ${s.bg} opacity-0 group-hover:opacity-20 blur-2xl transition-opacity duration-500 pointer-events-none`} />

                        {data?.imageSrc && (
                           <div className="absolute inset-0 opacity-25 mix-blend-luminosity">
                              <img src={data.imageSrc} className="w-full h-full object-cover" />
                           </div>
                        )}

                        {/* 3D Rendered Neon Icon Card */}
                        <div className={`relative z-10 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-white/10 group-hover:border-white/30 transition-all duration-300 group-hover:scale-105 bg-black/60 flex items-center justify-center ${s.glow}`}>
                           <img 
                             src={s.image} 
                             alt={s.label} 
                             className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                           />
                           {data && (
                             <div className={`absolute top-1.5 right-1.5 w-5 h-5 rounded-full ${s.bg} text-black font-bold text-[10px] flex items-center justify-center shadow-lg`}>
                                ✓
                             </div>
                           )}
                        </div>

                        {/* Text details */}
                        <div className="text-center relative z-10 w-full">
                           <span className={`block font-orbitron font-bold text-base tracking-wider transition-colors ${data ? 'text-white' : 'text-gray-200 group-hover:' + s.accentColor}`}>
                             {s.label}
                           </span>
                           <span className="block font-rajdhani text-[11px] text-gray-400 mt-0.5 uppercase tracking-wider font-semibold">
                             {s.desc}
                           </span>
                           {data && (
                             <div className={`mt-2 font-chakra text-[10px] text-white truncate w-full mx-auto bg-black/90 px-2 py-0.5 rounded border ${s.color}`}>
                               {data.extractedValue}
                             </div>
                           )}
                        </div>
                     </button>
                   )})}
                </div>

                <div className="mt-auto flex gap-3 relative z-10 pb-4">
                  <button 
                    disabled={!canResolveModel}
                    onClick={handleResolveModel}
                    className={`relative group overflow-hidden flex-1 py-4 border rounded font-orbitron font-bold tracking-widest text-xs flex flex-col items-center justify-center gap-1 transition-all ${canResolveModel ? 'border-amber-400 text-amber-400 hover:text-white shadow-[0_0_15px_rgba(251,191,36,0.3)] hover:shadow-[0_0_25px_rgba(251,191,36,0.5)]' : 'bg-transparent border-gray-800 text-gray-600'}`}
                  >
                    {canResolveModel && (
                       <div 
                         className="absolute left-0 top-0 bottom-0 bg-amber-400/20 group-hover:bg-amber-400/40 transition-all duration-1000 ease-out"
                         style={{ width: `${modelCertainty}%` }}
                       />
                    )}
                    <div className="relative z-10 flex flex-col items-center">
                       <Database className="w-5 h-5 mb-1" />
                       RESOLVE MODEL DPP
                       {canResolveModel && (
                          <span className="font-chakra text-[9px] text-amber-400/80 group-hover:text-amber-200 mt-1 transition-colors">
                            {modelCertainty}% CERTAINTY
                          </span>
                       )}
                    </div>
                  </button>
                  <button 
                    disabled={!canResolveUnit}
                    onClick={() => { void handleResolveUnit(); }}
                    className={`relative group overflow-hidden flex-1 py-4 border rounded font-orbitron font-bold tracking-widest text-xs flex flex-col items-center justify-center gap-1 transition-all ${canResolveUnit ? 'border-[#00f0ff] text-[#00f0ff] hover:text-white shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.5)]' : 'bg-transparent border-gray-800 text-gray-600'}`}
                  >
                    {canResolveUnit && (
                       <div 
                         className="absolute left-0 top-0 bottom-0 bg-[#00f0ff]/20 group-hover:bg-[#00f0ff]/40 transition-all duration-1000 ease-out"
                         style={{ width: `${unitCertainty}%` }}
                       />
                    )}
                    <div className="relative z-10 flex flex-col items-center">
                       <Hexagon className="w-5 h-5 mb-1" />
                       RESOLVE UNIT DPP
                       {canResolveUnit && (
                          <span className="font-chakra text-[9px] text-[#00f0ff]/80 group-hover:text-cyan-100 mt-1 transition-colors">
                            {unitCertainty}% CERTAINTY
                          </span>
                       )}
                    </div>
                  </button>
                </div>
              </div>
            )}
            {step === 1 && <QrScannerStep 
              mode="QR"
              onSkip={() => handleTabClick(0)} 
              onSuccess={(payload: any) => { 
                setSensorData(prev => {
                  const next = { ...prev };
                  if (payload.modelQr) {
                    next[1] = payload.modelQr;
                  }
                  if (payload.unitQr) {
                    next[7] = payload.unitQr;
                    
                    // AUTO-POPULATE Sensor 2 (Serial Sensor) with the extracted MAC Address!
                    next[2] = {
                      extractedValue: payload.unitQr.extractedValue,
                      isUnit: true,
                      raw: payload.unitQr.raw,
                      publicData: payload.unitQr.publicData
                    };
                    
                    // Auto-populate Sensor 5 (GTIN) with Article No if no GTIN was scanned
                    if (payload.unitQr.publicData?.sku && !next[5]) {
                      next[5] = {
                        extractedValue: payload.unitQr.publicData.sku,
                        isUnit: false,
                        raw: `https://whatt.io/p/sku-${payload.unitQr.publicData.sku}`,
                        publicData: {
                          sku: payload.unitQr.publicData.sku,
                          name: payload.unitQr.publicData.name || `SKU ${payload.unitQr.publicData.sku}`,
                          company: payload.unitQr.publicData.company || 'Smart Label'
                        }
                      };
                    }
                  }
                  
                  // Fallback if returned in classic single-scan format
                  if (!payload.modelQr && !payload.unitQr) {
                    if (payload.isUnit) {
                      next[7] = payload;
                      next[2] = payload; // Also populate Sensor 2!
                    } else {
                      next[1] = payload;
                    }
                  }
                  return next;
                }); 
                handleTabClick(0); 
              }} 
            />}
            {step === 2 && <OcrScannerStep 
              onSkip={() => handleTabClick(0)} 
              onSuccess={(payload) => { setSensorData(prev => ({ ...prev, [2]: payload })); handleTabClick(0); }} 
            />}
            {step === 3 && <VisualAiStep 
              onSkip={() => handleTabClick(0)} 
              onSuccess={(payload: any) => { 
                setSensorData(prev => {
                  const next = { ...prev };
                  next[3] = payload;
                  
                  // Auto-populate Sensor 4 (GTIN) with Article No if no GTIN is set yet and AI found one
                  if (payload.raw?.sku && payload.raw.sku !== 'N/A' && !next[4]) {
                    next[4] = {
                      extractedValue: payload.raw.sku,
                      isUnit: false,
                      raw: `https://whatt.io/p/sku-${payload.raw.sku}`,
                      publicData: {
                        sku: payload.raw.sku,
                        name: payload.raw.name || `SKU ${payload.raw.sku}`,
                        company: payload.raw.brand || 'AI Vision'
                      }
                    };
                  }
                  return next;
                });
                handleTabClick(0); 
              }} 
            />}
            {step === 4 && <QrScannerStep 
              mode="GTIN"
              onSkip={() => handleTabClick(0)} 
              onSuccess={(payload) => { setSensorData(prev => ({ ...prev, [4]: payload })); handleTabClick(0); }} 
            />}
            {step === 5 && <QrScannerStep 
              mode="ASIN"
              onSkip={() => handleTabClick(0)} 
              onSuccess={(payload) => { setSensorData(prev => ({ ...prev, [5]: payload })); handleTabClick(0); }} 
            />}
          </>
        )}
      </div>

      {/* Universal Carrier & Legal Mission Help Modal */}
      <InfoModal
        isOpen={infoModalOpen}
        onClose={() => setInfoModalOpen(false)}
        defaultTab={infoModalTab}
      />
    </div>
  );
}
