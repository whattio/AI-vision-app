import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Compass, 
  Smartphone, 
  Newspaper, 
  Server, 
  X, 
  ShieldCheck, 
  Layers, 
  Scale, 
  Eye, 
  Barcode, 
  QrCode, 
  ScanLine, 
  Camera, 
  CheckCircle2, 
  AlertCircle, 
  Unlock, 
  HelpCircle,
  ExternalLink,
  Cpu
} from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'mapping' | 'legal' | 'sensors' | 'ecosystem';
}

export default function InfoModal({ isOpen, onClose, defaultTab = 'mapping' }: InfoModalProps) {
  const [activeTab, setActiveTab] = useState<'mapping' | 'legal' | 'sensors' | 'ecosystem'>(defaultTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  const links = [
    {
      title: "Discover DPP Explorer",
      description: "Public Digital Product Passport explorer, brand showcase, and live digital twin verification.",
      url: "https://discover.whattio.com/",
      Icon: Compass,
      color: "#00f0ff",
      image: "/images/ecosystem/discover.jpg"
    },
    {
      title: "Substances of Concern (SoC)",
      description: "Multi-regional chemical compliance mapping EU REACH, Sweden KemI PRIO & US Prop 65.",
      url: "https://soc.product-passports.eu/",
      Icon: Smartphone,
      color: "#c084fc",
      image: "/images/ecosystem/appstore.jpg"
    },
    {
      title: "Critical Raw Materials (CRM)",
      description: "Regulation (EU) 2024/1252 permanent magnet audits and open digital product passport compliance.",
      url: "https://crm.product-passports.eu/",
      Icon: Server,
      color: "#34d399",
      image: "/images/ecosystem/aegis.jpg"
    },
    {
      title: "whatt.io Newsroom",
      description: "Global circularity insights, regulatory updates, press releases, and editorial intelligence.",
      url: "https://news.whattio.com/",
      Icon: Newspaper,
      color: "#fbbf24",
      image: "/images/ecosystem/news.jpg"
    }
  ];

  const sensors = [
    {
      name: "AI Vision (Multimodal Recognition)",
      tag: "Zero-Label Fallback",
      desc: "Photographs the physical product form factor and chassis markings. When all original stickers, QR codes, or labels have worn off or been destroyed, multimodal AI inspects geometry and visual features to identify the product model.",
      Icon: Eye,
      color: "#fbbf24",
      image: "/images/sensors/ai.jpg"
    },
    {
      name: "GTIN / EAN Barcodes",
      tag: "Existing Retail Identifiers",
      desc: "Scans standard 1D barcodes (EAN-13, EAN-8, UPC) already printed on packaging or rating plates. Maps existing barcode numbers directly to authoritative DPPs without requiring manufacturers to apply new tags.",
      Icon: Barcode,
      color: "#c084fc",
      image: "/images/sensors/gtin.jpg"
    },
    {
      name: "Amazon ASIN / FNSKU",
      tag: "Logistics & Supply Chain",
      desc: "Decodes Code 128 barcodes used across global fulfillment centers. Connects warehouse and retail packaging identifiers to the product's environmental and circularity passport.",
      Icon: ScanLine,
      color: "#f43f5e",
      image: "/images/sensors/asin.jpg"
    },
    {
      name: "Chassis Serials & OCR",
      tag: "Laser Engravings & MAC",
      desc: "On-device optical character recognition for laser-etched serial numbers on metal chassis and printed PCB MAC addresses where physical adhesive stickers cannot survive.",
      Icon: Camera,
      color: "#00ff9d",
      image: "/images/sensors/serial.jpg"
    },
    {
      name: "QR & GS1 Digital Links",
      tag: "Universal URL & JSON Tags",
      desc: "Reads standard web URLs, universal GS1 Digital Link paths, and direct JSON technical labels (standard on industrial electronics) to extract model and unit keys directly.",
      Icon: QrCode,
      color: "#00f0ff",
      image: "/images/sensors/qr.jpg"
    }
  ];

  return createPortal(
    <div 
      className="fixed inset-0 z-[9999] bg-black/90 backdrop-blur-md overflow-y-auto flex items-start justify-center p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative my-8 w-full max-w-3xl bg-[#07090f] border border-[#00f0ff]/30 rounded-2xl shadow-[0_0_60px_rgba(0,240,255,0.12)] overflow-hidden text-left"
        onClick={e => e.stopPropagation()}
      >

        {/* ── Modal Header ── */}
        <div className="p-4 sm:p-5 border-b border-[#00f0ff]/20 bg-gradient-to-r from-black via-[#080d1a] to-black flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#00f0ff]/10 border border-[#00f0ff]/30 text-[#00f0ff] shadow-[0_0_15px_rgba(0,240,255,0.25)]">
              <HelpCircle className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-orbitron text-sm sm:text-base font-black tracking-wider text-white uppercase">
                  MY PRODUCT PASSPORTS
                </span>
                <span className="font-chakra text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00ff9d]/10 border border-[#00ff9d]/30 text-[#00ff9d] hidden xs:inline">
                  SOVEREIGN LENS
                </span>
              </div>
              <p className="font-chakra text-[11px] text-gray-400 mt-0.5">
                Physical Carrier-to-DPP Resolver • Data Lake • Zero Vendor Lock-in
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg border border-gray-800 text-gray-400 hover:text-white hover:border-[#00f0ff]/50 bg-black/40 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ── Tab Navigation ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 bg-black/60 border-b border-gray-800 font-chakra text-[11px] uppercase tracking-wider">
          <button
            onClick={() => setActiveTab('mapping')}
            className={`py-3 px-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'mapping'
                ? 'border-[#00f0ff] text-[#00f0ff] font-bold bg-[#00f0ff]/10 shadow-[inset_0_-2px_10px_rgba(0,240,255,0.2)]'
                : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-white/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>HOW MAPPING WORKS</span>
          </button>
          <button
            onClick={() => setActiveTab('legal')}
            className={`py-3 px-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'legal'
                ? 'border-[#00ff9d] text-[#00ff9d] font-bold bg-[#00ff9d]/10 shadow-[inset_0_-2px_10px_rgba(0,255,157,0.2)]'
                : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-white/5'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>LEGAL & ESPR</span>
          </button>
          <button
            onClick={() => setActiveTab('sensors')}
            className={`py-3 px-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'sensors'
                ? 'border-amber-400 text-amber-400 font-bold bg-amber-400/10 shadow-[inset_0_-2px_10px_rgba(251,191,36,0.2)]'
                : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-white/5'
            }`}
          >
            <ScanLine className="w-3.5 h-3.5" />
            <span>5 SENSOR SUITE</span>
          </button>
          <button
            onClick={() => setActiveTab('ecosystem')}
            className={`py-3 px-3 text-center border-b-2 flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'ecosystem'
                ? 'border-[#c084fc] text-[#c084fc] font-bold bg-[#c084fc]/10 shadow-[inset_0_-2px_10px_rgba(192,132,252,0.2)]'
                : 'border-transparent text-gray-400 hover:text-gray-200 hover:bg-white/5'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>ECOSYSTEM</span>
          </button>
        </div>

        {/* ── Modal Body Content ── */}
        <div className="p-4 sm:p-6 max-h-[70vh] overflow-y-auto space-y-6">

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* TAB 1: HOW MAPPING WORKS (MISSION & PURPOSE)                  */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          {activeTab === 'mapping' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              
              {/* Critical Clarification Callout */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-[#00f0ff]/15 via-black to-[#00f0ff]/5 border border-[#00f0ff]/40 shadow-[0_0_20px_rgba(0,240,255,0.1)]">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#00f0ff]/20 text-[#00f0ff] shrink-0 mt-0.5">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-orbitron text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                      Not a Replacement for DPPs — A Universal Carrier Resolver
                    </h4>
                    <p className="font-rajdhani text-sm text-gray-200 mt-1.5 leading-relaxed font-semibold">
                      This application <span className="text-[#00f0ff] underline decoration-[#00f0ff]/50">does NOT replace</span> Digital Product Passports (DPPs) or their official QR codes and NFC tags. The official passport remains the authoritative source of circularity, carbon footprint, and materials data hosted on manufacturer or platform servers.
                    </p>
                    <p className="font-rajdhani text-xs sm:text-sm text-gray-300 mt-2 leading-relaxed">
                      Instead, this app provides <strong className="text-white">another way of reaching the data</strong> by mapping existing physical identifiers (barcodes, serial etchings, Amazon ASINs, PCB MAC addresses, or AI product photos) to the passport URL via an open community repository (the Data Lake).
                    </p>
                  </div>
                </div>
              </div>

              {/* The Real-World Problem */}
              <div className="space-y-3">
                <h4 className="font-orbitron text-xs text-gray-300 uppercase tracking-widest font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400" />
                  <span>The Real-World Circular Economy Challenge</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-rajdhani">
                  <div className="p-3.5 rounded-xl bg-[#0d121f] border border-gray-800 space-y-1.5">
                    <span className="font-chakra text-[11px] font-bold text-amber-400 uppercase tracking-wider block">
                      Physical Tags Degrade & Disappear
                    </span>
                    <p className="text-gray-300 leading-relaxed">
                      Over a 5 to 20-year product lifecycle, adhesive sticker QR codes get scratched off, bleached by sunlight, washed away, or torn. NFC tags can fail or become shielded behind aluminum chassis.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#0d121f] border border-gray-800 space-y-1.5">
                    <span className="font-chakra text-[11px] font-bold text-[#00ff9d] uppercase tracking-wider block">
                      Pre-Existing Physical Markings
                    </span>
                    <p className="text-gray-300 leading-relaxed">
                      Products already carry physical identifiers: laser-engraved chassis serials, EAN/GTIN retail barcodes, printed MAC addresses, or packaging ASINs. Manufacturers often prefer using these over printing redundant tags.
                    </p>
                  </div>
                </div>
              </div>

              {/* The Data Lake Architecture */}
              <div className="p-4 rounded-xl bg-black/60 border border-gray-800 space-y-3">
                <h4 className="font-orbitron text-xs text-white uppercase tracking-widest font-bold flex items-center gap-2">
                  <Server className="w-4 h-4 text-[#00f0ff]" />
                  <span>The Common Repository (Data Lake)</span>
                </h4>
                <p className="font-rajdhani text-xs sm:text-sm text-gray-300 leading-relaxed">
                  All carrier-to-DPP mappings are federated in an open repository (<code className="text-[#00f0ff] font-mono text-xs">lake.product-passports.eu</code>). 
                  When a consumer, repair technician, or recycling plant scans any physical identifier, the resolver queries the Data Lake to find the matching passport:
                </p>

                {/* Workflow Diagram */}
                <div className="p-3 rounded-lg bg-[#05070d] border border-[#00f0ff]/20 font-mono text-[11px] space-y-2">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-gray-300">
                    <span className="px-2 py-1 rounded bg-amber-400/10 border border-amber-400/30 text-amber-300">
                      1. Any Physical Carrier (Chassis S/N, Barcode, Photo)
                    </span>
                    <span className="text-[#00f0ff] font-bold">➔</span>
                    <span className="px-2 py-1 rounded bg-[#00f0ff]/10 border border-[#00f0ff]/30 text-[#00f0ff]">
                      2. Common Data Lake
                    </span>
                    <span className="text-[#00f0ff] font-bold">➔</span>
                    <span className="px-2 py-1 rounded bg-[#00ff9d]/10 border border-[#00ff9d]/30 text-[#00ff9d]">
                      3. DPP (Any Platform)
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-chakra text-[#00ff9d] pt-1">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>The DPP is found regardless of whether the original QR code or NFC tag is missing, worn, or never affixed.</span>
                </div>
              </div>

            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* TAB 2: LEGAL RATIONALE (EU ESPR & EUROPEAN STANDARDS)          */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          {activeTab === 'legal' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              
              {/* Sovereign Anti-Lockin Callout */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-[#00ff9d]/15 via-black to-[#00ff9d]/5 border border-[#00ff9d]/40 shadow-[0_0_20px_rgba(0,255,157,0.1)]">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-[#00ff9d]/20 text-[#00ff9d] shrink-0 mt-0.5">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-orbitron text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                      Legal Mandate: Why Open Source & 100% Free
                    </h4>
                    <p className="font-rajdhani text-sm text-gray-200 mt-1.5 leading-relaxed font-semibold">
                      Under <strong className="text-white">Regulation (EU) 2024/1781 (ESPR)</strong> and <strong className="text-white">European Harmonized Standards</strong> (CEN/CENELEC framework for DPP data carriers), access to Digital Product Passport data must be <span className="text-[#00ff9d] underline decoration-[#00ff9d]/50">open, free of charge, interoperable, and non-discriminatory</span>.
                    </p>
                    <p className="font-rajdhani text-xs sm:text-sm text-gray-300 mt-2 leading-relaxed">
                      Making this carrier-to-DPP resolver <strong className="text-[#00ff9d]">100% free and GNU AGPLv3 open-source</strong> guarantees that public circularity data will <strong className="text-white">NEVER be subjected to vendor lock-in</strong>, corporate tollbooths, or proprietary hardware barriers.
                    </p>
                  </div>
                </div>
              </div>

              {/* Statutory Pillars Breakdown */}
              <div className="space-y-3">
                <h4 className="font-orbitron text-xs text-gray-300 uppercase tracking-widest font-bold flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#00ff9d]" />
                  <span>Statutory Compliance & Anti-Monopoly Principles</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-rajdhani">
                  
                  {/* Pillar 1: No Vendor Lock-in */}
                  <div className="p-3.5 rounded-xl bg-[#0d121f] border border-gray-800 space-y-1.5 hover:border-[#00f0ff]/40 transition-colors">
                    <div className="flex items-center gap-1.5 text-[#00f0ff] font-chakra text-[11px] font-bold uppercase tracking-wider">
                      <Unlock className="w-4 h-4" />
                      <span>1. Absolute Prevention of Vendor Lock-In</span>
                    </div>
                    <p className="text-gray-300 leading-relaxed">
                      If carrier mapping and resolution algorithms were proprietary, a single commercial SaaS vendor could capture the gateway to European product data — charging exit fees, per-query lookup tolls, or annual subscriptions. By releasing the entire resolution codebase under GNU AGPLv3 with an open Data Lake, no single vendor (including whatt.io) can ever lock anyone in. Anyone can inspect, fork, or self-host this software.
                    </p>
                  </div>

                  {/* Pillar 2: ESPR Article 10 Free-of-Charge */}
                  <div className="p-3.5 rounded-xl bg-[#0d121f] border border-gray-800 space-y-1.5 hover:border-[#00ff9d]/40 transition-colors">
                    <div className="flex items-center gap-1.5 text-[#00ff9d] font-chakra text-[11px] font-bold uppercase tracking-wider">
                      <ShieldCheck className="w-4 h-4" />
                      <span>2. ESPR Article 10(2)(b): Free of Charge Access</span>
                    </div>
                    <p className="text-gray-300 leading-relaxed">
                      ESPR explicitly mandates: <em>"The data carrier and the unique product identifier shall be accessible free of charge to customers, economic operators, customs authorities, and competent national authorities."</em> Commercial gatekeepers charging subscription fees or demanding paid scanner hardware violate this statutory guarantee. This app ensures friction-free access for everyone.
                    </p>
                  </div>

                  {/* Pillar 3: European Harmonized Standards */}
                  <div className="p-3.5 rounded-xl bg-[#0d121f] border border-gray-800 space-y-1.5 hover:border-amber-400/40 transition-colors">
                    <div className="flex items-center gap-1.5 text-amber-400 font-chakra text-[11px] font-bold uppercase tracking-wider">
                      <Cpu className="w-4 h-4" />
                      <span>3. European Harmonized Standards (CEN/CENELEC)</span>
                    </div>
                    <p className="text-gray-300 leading-relaxed">
                      European standards for DPP data carriers (CEN/CENELEC/ETSI framework) require open, non-proprietary identifier resolution (such as GS1 Digital Link and standard URL routing). A resolver must operate as an open discovery conduit rather than a closed proprietary database, ensuring seamless interoperability across European member states.
                    </p>
                  </div>

                  {/* Pillar 4: Recyclers & Right-to-Repair */}
                  <div className="p-3.5 rounded-xl bg-[#0d121f] border border-gray-800 space-y-1.5 hover:border-[#c084fc]/40 transition-colors">
                    <div className="flex items-center gap-1.5 text-[#c084fc] font-chakra text-[11px] font-bold uppercase tracking-wider">
                      <Layers className="w-4 h-4" />
                      <span>4. Independent Recyclers & Repairers</span>
                    </div>
                    <p className="text-gray-300 leading-relaxed">
                      Small repair shops and municipal e-waste recyclers operate on tight margins and cannot purchase 50 different proprietary scanner systems or paid licenses for each brand. A 100% free web app accessible from any smartphone camera democratizes circularity compliance and guarantees non-discriminatory access across the value chain.
                    </p>
                  </div>

                </div>
              </div>

              {/* Comparison Box */}
              <div className="p-4 rounded-xl bg-black/60 border border-gray-800 space-y-3">
                <h4 className="font-orbitron text-xs text-white uppercase tracking-widest font-bold">
                  Sovereign Open Source vs. Closed Vendor Lock-In
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-rajdhani">
                  <div className="p-3 rounded-lg bg-[#14080a] border border-[#ff003c]/30 space-y-1">
                    <span className="font-chakra text-[10px] font-bold text-[#ff003c] uppercase tracking-wider">
                      ✕ Closed Commercial Lock-In
                    </span>
                    <ul className="text-gray-400 space-y-1 text-[11px] list-disc list-inside">
                      <li>Proprietary scanner apps required</li>
                      <li>Pay-per-scan or paid API subscriptions</li>
                      <li>Data locked in proprietary silos</li>
                      <li>System collapses if vendor ceases operations</li>
                    </ul>
                  </div>
                  <div className="p-3 rounded-lg bg-[#05140d] border border-[#00ff9d]/30 space-y-1">
                    <span className="font-chakra text-[10px] font-bold text-[#00ff9d] uppercase tracking-wider">
                      ✓ Sovereign Open Resolver (This App)
                    </span>
                    <ul className="text-gray-300 space-y-1 text-[11px] list-disc list-inside">
                      <li>Works in any standard web browser camera</li>
                      <li>100% free of charge under GNU AGPLv3</li>
                      <li>Routes to passports on ANY DPP platform</li>
                      <li>Open federated Data Lake — zero lock-in</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* License Quote & Attribution */}
              <div className="p-3.5 rounded-xl bg-[#05070d] border border-gray-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="font-chakra text-xs text-gray-400">
                  <span>Published under </span>
                  <strong className="text-[#00ff9d]">GNU AGPLv3 + Dual Commercial License</strong>
                  <span> • Asgaard Technology / whatt.io</span>
                </div>
                <span className="font-orbitron text-[9px] text-[#00ff9d] border border-[#00ff9d]/30 px-2.5 py-1 rounded-full bg-[#00ff9d]/10 font-bold uppercase tracking-widest shrink-0">
                  ZERO VENDOR LOCK-IN
                </span>
              </div>

            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* TAB 3: 5 SENSOR EXTRACTION SUITE                              */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          {activeTab === 'sensors' && (
            <div className="space-y-5 animate-in fade-in duration-200">
              <p className="font-rajdhani text-xs sm:text-sm text-gray-300 leading-relaxed">
                The application equips any camera or smartphone with 5 sovereign extraction methods, bridging physical hardware to digital product passports without proprietary equipment:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {sensors.map(({ name, tag, desc, Icon, color, image }) => (
                  <div 
                    key={name}
                    className="p-3.5 rounded-xl bg-[#0d121f] border border-gray-800 hover:border-gray-700 transition-all flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-white/10 shrink-0 bg-black">
                        <img src={image} alt={name} className="w-full h-full object-cover" />
                        <div 
                          style={{ borderColor: `${color}60`, color }}
                          className="absolute bottom-0 right-0 p-0.5 rounded-tl-md bg-black/90 border-t border-l"
                        >
                          <Icon className="w-3 h-3" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-orbitron text-[11px] font-bold text-white uppercase truncate">
                            {name}
                          </span>
                        </div>
                        <span 
                          style={{ color, borderColor: `${color}40`, backgroundColor: `${color}15` }}
                          className="inline-block font-chakra text-[8px] font-bold px-1.5 py-0.2 rounded border uppercase tracking-wider mt-1"
                        >
                          {tag}
                        </span>
                      </div>
                    </div>
                    <p className="font-rajdhani text-xs text-gray-300 leading-relaxed">
                      {desc}
                    </p>
                  </div>
                ))}
              </div>

              {/* Technical Specifications Sub-Section */}
              <div className="p-4 rounded-xl bg-black/60 border border-gray-800 space-y-3">
                <h4 className="font-orbitron text-xs text-white uppercase tracking-widest font-bold flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-[#00f0ff]" />
                  <span>Technical Data Carrier Specifications</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-rajdhani">
                  {/* GS1 Digital Link */}
                  <div className="p-3 rounded-lg bg-[#05070d] border border-[#00f0ff]/20 space-y-1.5">
                    <span className="font-chakra text-[10px] font-bold text-[#00f0ff] uppercase tracking-wider block">
                      GS1 Digital Link URI Architecture
                    </span>
                    <p className="text-gray-400 text-[11px] leading-relaxed">
                      Standardized alphanumeric syntax embedding Application Identifiers:
                    </p>
                    <div className="p-2 rounded bg-black border border-white/10 font-mono text-[9px] text-[#00f0ff] overflow-x-auto">
                      https://id.whatt.io/01/07350149210014/21/SER12345
                    </div>
                    <div className="flex flex-wrap gap-1 text-[8px] font-mono text-gray-400 pt-1">
                      <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">(01) GTIN</span>
                      <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">(21) Serial</span>
                      <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10">(10) Lot</span>
                    </div>
                  </div>

                  {/* Direct JSON Technical Matrix */}
                  <div className="p-3 rounded-lg bg-[#05070d] border border-[#00ff9d]/20 space-y-1.5">
                    <span className="font-chakra text-[10px] font-bold text-[#00ff9d] uppercase tracking-wider block">
                      Direct JSON Matrix Labels (Industrial)
                    </span>
                    <p className="text-gray-400 text-[11px] leading-relaxed">
                      Widely utilized across Asian electronics manufacturing:
                    </p>
                    <div className="p-2 rounded bg-black border border-white/10 font-mono text-[9px] text-[#00ff9d] overflow-x-auto">
                      {`{"mac": "53:32:EB:9A:00:23", "sku": "987654", "name": "..."}`}
                    </div>
                    <p className="text-gray-400 text-[10px] pt-1">
                      Directly parses MAC & SKU keys to resolve the model in the Data Lake without a URL resolver.
                    </p>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/* TAB 4: SISTER ECOSYSTEM & DATABASES                           */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          {activeTab === 'ecosystem' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <p className="font-rajdhani text-xs sm:text-sm text-gray-300 leading-relaxed">
                My Product Passports operates as the sovereign physical carrier resolver within the wider <strong className="text-white">product-passports.eu</strong> open circularity ecosystem:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {links.map(({ title, description, url, Icon, color, image }) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col border border-white/10 rounded-xl overflow-hidden text-decoration-none bg-black/40 hover:border-cyan-500/40 transition-all group"
                  >
                    <div className="relative h-28 overflow-hidden bg-black/80 border-b border-white/5">
                      <img
                        src={image}
                        alt={title}
                        className="w-full h-full object-cover object-top opacity-80 group-hover:scale-105 group-hover:opacity-100 transition-all duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07090f] via-transparent to-transparent" />
                      <div className="absolute bottom-2.5 left-3 flex items-center gap-2">
                        <div 
                          style={{ borderColor: `${color}60`, color }}
                          className="p-1 rounded-md bg-black/80 border"
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-orbitron text-[10px] text-white font-bold uppercase tracking-wider drop-shadow-md">
                          {title}
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 flex flex-col justify-between flex-1 gap-2 border-l-2" style={{ borderLeftColor: color }}>
                      <p className="font-rajdhani text-xs text-gray-400 leading-relaxed">
                        {description}
                      </p>
                      <div className="flex items-center gap-1 font-orbitron text-[9px] uppercase tracking-wider pt-1" style={{ color }}>
                        <span>VISIT REPOSITORY</span>
                        <ExternalLink className="w-3 h-3" />
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* ── Modal Footer ── */}
        <div className="p-4 border-t border-[#00f0ff]/20 bg-gradient-to-r from-black via-[#080d1a] to-black flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-gray-400 font-chakra text-[10px]">
            <ShieldCheck className="w-4 h-4 text-[#00ff9d]" />
            <span>Open Data Standard • Compliant with EU ESPR 2024/1781</span>
          </div>

          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-[#00f0ff]/20 to-[#00ff9d]/20 hover:from-[#00f0ff] hover:to-[#00ff9d] hover:text-black border border-[#00f0ff]/50 text-[#00f0ff] font-orbitron text-xs font-bold uppercase tracking-widest rounded-xl transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] cursor-pointer flex items-center justify-center gap-2"
          >
            <span>GOT IT / CLOSE</span>
          </button>
        </div>

      </div>
    </div>,
    document.body
  );
}
