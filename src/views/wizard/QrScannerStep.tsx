import { useEffect, useState, useRef } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { AlertTriangle, ShieldCheck, ScanLine, ChevronLeft, Check } from 'lucide-react';
import { parseGs1DigitalLink } from '../../lib/gs1Parser';

interface QrScannerStepProps {
  onSkip: () => void;
  onSuccess: (payload: { extractedValue: string, isUnit?: boolean, raw?: any, publicData?: any, modelQr?: any, unitQr?: any }) => void;
  mode?: 'QR' | 'GTIN' | 'ASIN';
}

interface SmartQrResult {
  isSmartQr: boolean;
  mac?: string;
  sku?: string;
  name?: string;
  rawText: string;
}

/**
 * Parses raw text from non-URL QR codes using advanced heuristics.
 * Identifies MAC addresses, Article Numbers (SKUs), and Product Names.
 */
export function parseSmartQrText(text: string): SmartQrResult {
  const result: SmartQrResult = {
    isSmartQr: false,
    rawText: text
  };

  const trimmed = text.trim();
  // If it's a URL, it is NOT a raw smart text QR
  if (/^https?:\/\//i.test(trimmed) || trimmed.toLowerCase().includes('whatt.io/')) {
    return result;
  }

  // 1. Direct JSON Parse Attempt
  try {
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      const obj = JSON.parse(trimmed);
      const keys = Object.keys(obj);
      
      let mac: string | undefined = undefined;
      let sku: string | undefined = undefined;
      let name: string | undefined = undefined;

      for (const k of keys) {
        const val = String(obj[k]).trim();
        const lowerK = k.toLowerCase();
        
        if (lowerK === 'mac' || lowerK.includes('macaddress') || lowerK.includes('serial') || lowerK === 'sn') {
          mac = val;
        } else if (lowerK === 'artnr' || lowerK === 'art' || lowerK === 'sku' || lowerK.includes('modelnumber') || lowerK.includes('itemno')) {
          sku = val;
        } else if (lowerK === 'sys' || lowerK === 'name' || lowerK === 'product' || lowerK === 'device' || lowerK === 'model') {
          name = val;
        }
      }
      
      if (mac || sku || name) {
        return {
          isSmartQr: true,
          mac,
          sku,
          name,
          rawText: text
        };
      }
    }
  } catch (e) {
    // Fail-safe: if JSON.parse fails, continue to heuristics below
  }

  // 2. Delimiter Heuristics
  // Clean quotes/braces to prevent JSON-like key-value structures from failing label matches
  const cleanedText = trimmed.replace(/["'{}]/g, '');

  const delimiters = [';', ',', '|', '\n'];
  let segments: string[] = [];
  
  for (const d of delimiters) {
    if (cleanedText.includes(d)) {
      segments = cleanedText.split(d).map(s => s.trim()).filter(Boolean);
      break;
    }
  }

  if (segments.length === 0) {
    segments = [cleanedText];
  }

  // Regex patterns (supporting standard 6-byte and EUI-64 8-byte MACs)
  const macRegex = /(?:[0-9A-Fa-f]{2}[:-]){5,7}[0-9A-Fa-f]{2}/i;
  const rawMacRegex = /\b[0-9A-Fa-f]{12,16}\b/i;
  
  const labelMacRegex = /\b(?:mac|macaddr|macaddress|addr|sn|serial)[:=\s]*([0-9A-Fa-f]{12,16}|(?:[0-9A-Fa-f]{2}[:-]){5,7}[0-9A-Fa-f]{2})\b/i;
  const labelSkuRegex = /\b(?:art(?:icle)?(?:[-_\s]?n(?:o|um|umber|r)?)?|part[-_\s]?n(?:o|um|umber|r)?|sku|model|item(?:[-_\s]?n(?:o|um|umber|r)?)?)\b[:=\s]*([A-Za-z0-9_-]+)/i;
  const labelNameRegex = /\b(?:prod(?:uct)?(?:[-_\s]?name)?|name|device|desc(?:ription)?|sys)\b[:=\s]*([^;\n,\r|]+)/i;

  let extractedMac: string | undefined = undefined;
  let extractedSku: string | undefined = undefined;
  let extractedName: string | undefined = undefined;

  const parsedIndices = new Set<number>();

  // Pass 1: Labeled fields (explicitly matches "MAC:...", "ArtNr:...")
  segments.forEach((seg, index) => {
    const macMatch = seg.match(labelMacRegex);
    if (macMatch) {
      extractedMac = macMatch[1];
      parsedIndices.add(index);
      return;
    }
    
    const skuMatch = seg.match(labelSkuRegex);
    if (skuMatch) {
      extractedSku = skuMatch[1];
      parsedIndices.add(index);
      return;
    }
    
    const nameMatch = seg.match(labelNameRegex);
    if (nameMatch) {
      extractedName = nameMatch[1];
      parsedIndices.add(index);
      return;
    }
  });

  // Pass 2: Unlabeled MAC detection
  segments.forEach((seg, index) => {
    if (parsedIndices.has(index)) return;

    if (!extractedMac) {
      const macMatch = seg.match(macRegex);
      if (macMatch) {
        extractedMac = macMatch[0];
        parsedIndices.add(index);
        return;
      }
      
      const rawMacMatch = seg.match(rawMacRegex);
      if (rawMacMatch) {
        if (/[A-Fa-f]/.test(rawMacMatch[0])) {
          extractedMac = rawMacMatch[0];
          parsedIndices.add(index);
          return;
        }
      }
    }
  });

  // Pass 3: Distinguish leftover SKU / Article numbers
  segments.forEach((seg, index) => {
    if (parsedIndices.has(index)) return;

    const cleanSeg = seg.replace(/[:=]/g, '').trim();
    if (!extractedSku && /^[A-Za-z0-9_-]{4,15}$/.test(cleanSeg) && /^\d+$/.test(cleanSeg)) {
      extractedSku = cleanSeg;
      parsedIndices.add(index);
      return;
    }
    
    if (!extractedSku && /^[A-Z0-9_-]{5,15}$/i.test(cleanSeg) && !cleanSeg.includes(' ')) {
      extractedSku = cleanSeg;
      parsedIndices.add(index);
      return;
    }
  });

  // Pass 4: Treat remaining readable chunk as the Product Name
  segments.forEach((seg, index) => {
    if (parsedIndices.has(index)) return;
    
    if (!extractedName) {
      const cleanName = seg.replace(/^(?:product|name|device|desc)[:=\s]*/i, '').trim();
      if (cleanName.length > 2) {
        extractedName = cleanName;
        parsedIndices.add(index);
      }
    }
  });

  if (extractedMac || extractedSku || extractedName) {
    result.isSmartQr = true;
    result.mac = extractedMac;
    result.sku = extractedSku;
    result.name = extractedName;
  }

  return result;
}

const stopAllCameraTracks = () => {
  try {
    if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
      const videoElements = document.querySelectorAll('video');
      videoElements.forEach(video => {
        const stream = video.srcObject as MediaStream;
        if (stream && stream.getTracks) {
          stream.getTracks().forEach(track => {
            track.stop();
            console.log("[Camera Scavenger] Explicitly stopped video track:", track.label);
          });
          video.srcObject = null;
        }
      });
    }
  } catch (e) {
    console.error("[Camera Scavenger Error] Failed to explicitly stop tracks:", e);
  }
};

export default function QrScannerStep({ onSkip, onSuccess, mode = 'QR' }: QrScannerStepProps) {
  const [error, setError] = useState<string | null>(null);
  const [isInferencing, setIsInferencing] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  // Dual-QR states
  const [scannedModel, setScannedModel] = useState<any>(null);
  const [scannedUnit, setScannedUnit] = useState<any>(null);
  const [scanMessage, setScanMessage] = useState<string | null>(null);
  const lastScannedText = useRef<string | null>(null);
  const lastScannedTime = useRef<number>(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        scannerRef.current = new Html5Qrcode("wizard-qr-reader");

        let formatsToSupport = [Html5QrcodeSupportedFormats.QR_CODE];
        if (mode === 'GTIN') {
           formatsToSupport = [
             Html5QrcodeSupportedFormats.EAN_13,
             Html5QrcodeSupportedFormats.EAN_8,
             Html5QrcodeSupportedFormats.UPC_A,
             Html5QrcodeSupportedFormats.UPC_E
           ];
        } else if (mode === 'ASIN') {
           formatsToSupport = [Html5QrcodeSupportedFormats.CODE_128];
        }

        const config = { 
          fps: 15, 
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
          formatsToSupport
        };

        scannerRef.current.start(
          { facingMode: "environment" },
          config,
          (decodedText) => {
            console.log("QR Data:", decodedText);
            
            if (mode === 'ASIN' && decodedText.startsWith('http')) {
              console.log("Ignored QR code during ASIN scan:", decodedText);
              return;
            }

            // Continuous scanning logic: prevent scanning same code within 1.5 seconds
            const now = Date.now();
            if (decodedText === lastScannedText.current && now - lastScannedTime.current < 1500) {
              return;
            }
            lastScannedText.current = decodedText;
            lastScannedTime.current = now;
            
            const getUnitIdentifier = (url: string) => {
               // 1. Try explicit query params (?sn=, ?uid=, etc)
               const queryMatch = url.match(/(?:\?|&)(?:sn|serialnumber|mac|uid|id|serial)=([^&]+)/i);
               if (queryMatch) return queryMatch[1];
               
               // 2. Try explicit /SN/path
               const snPathMatch = url.match(/\/SN\/([A-Za-z0-9_-]+)/i);
               if (snPathMatch) return snPathMatch[1];
               
               // 3. Try NFC UID / MAC format (e.g. 53:32:EB:9A:00:00:01) anywhere in the path
               const nfcUidMatch = url.match(/\/([A-F0-9]{2}(?::[A-F0-9]{2})+)(?:\?|$|\/)/i);
               if (nfcUidMatch) return nfcUidMatch[1];

               // 4. Try whatt.io path structure: whatt.io/{numeric_or_string_id}/{unit_serial_or_uid}
               // Excluding /p/ routes which usually denote just a product model.
               const whattPattern = url.match(/whatt\.io\/(?!p\/)[^/]+\/([^/?]+)/i);
               if (whattPattern) return whattPattern[1];

               // 5. Try Aegis Vault / Explorer path structure: {domain}/{team_id}/{product_id}/{unit_serial}
               const aegisPattern = url.match(/(?:explorer\.whattio\.com|aegis-vault\.eu)\/[^/]+\/[^/]+\/([^/?]+)/i);
               if (aegisPattern) return aegisPattern[1];

               // 6. Generic deep link fallback: if URL has >= 3 path segments, assume the last one is a serial
               try {
                  const urlObj = new URL(url);
                  const segments = urlObj.pathname.split('/').filter(Boolean);
                  if (segments.length >= 3 && !urlObj.pathname.endsWith('.html') && !urlObj.pathname.endsWith('.php')) {
                     return segments[segments.length - 1];
                  }
               } catch(e) {}

               // 7. Try pure alphanumeric string (not a URL, no HTTP) as a direct serial
               if (/^[A-Za-z0-9_-]+$/.test(url) && !url.toLowerCase().startsWith('http')) {
                  return url;
               }

               return null;
            };

            if (mode === 'QR') {
              const gs1Result = parseGs1DigitalLink(decodedText);
              
              if (gs1Result.isGs1) {
                // GS1 Digital Link Scanned
                const primaryVal = gs1Result.primaryKey?.value || '';
                // const primaryLabel = gs1Result.primaryKey?.label || 'gtin';
                const primaryKeyName = gs1Result.primaryKey?.name || 'GTIN';
                
                let modelUrl = decodedText;
                try {
                  const urlObj = new URL(decodedText);
                  modelUrl = `${urlObj.origin}/${gs1Result.primaryKey?.key || '01'}/${primaryVal}`;
                } catch (e) {}

                const serialVal = gs1Result.qualifiers.ser;
                const lotVal = gs1Result.qualifiers.lot;
                const unitVal = serialVal || lotVal;

                setScannedModel({
                  extractedValue: modelUrl,
                  isUnit: false,
                  raw: modelUrl,
                  publicData: {
                    name: `GS1 Resolved: ${primaryVal}`,
                    company: primaryKeyName,
                    sku: primaryVal
                  }
                });

                if (unitVal) {
                  setScannedUnit({
                    extractedValue: unitVal,
                    isUnit: true,
                    raw: decodedText,
                    publicData: {
                      sku: primaryVal,
                      name: serialVal ? `Serialized Unit (${serialVal})` : `Batch Lot (${lotVal})`,
                      company: primaryKeyName,
                      isSmartParsed: true,
                      mac: serialVal || undefined,
                      lot: lotVal || undefined
                    }
                  });
                  setScanMessage(`⚙️ GS1 ${serialVal ? 'Serial' : 'Batch'} Link Scanned! ${serialVal ? 'S/N' : 'Lot'}: ${unitVal}`);
                } else {
                  setScanMessage(`🔗 GS1 Model Link Scanned! ID: ${primaryVal}`);
                }
              } else {
                // Check if it's a Smart technical plain text QR code
                const smartResult = parseSmartQrText(decodedText);
                
                if (smartResult.isSmartQr) {
                  const macVal = smartResult.mac || smartResult.sku || decodedText;
                  const unitPayload = {
                    extractedValue: macVal,
                    isUnit: true,
                    raw: decodedText,
                    publicData: {
                      sku: smartResult.sku,
                      name: smartResult.name || `Technical Device (${macVal})`,
                      company: 'Technical Label',
                      isSmartParsed: true,
                      mac: smartResult.mac
                    }
                  };
                  
                  setScannedUnit(unitPayload);
                  setScanMessage(`⚙️ Smart Label QR Scanned! MAC/SN: ${macVal}`);
                  
                  // Cooperative mapping: if we don't have a model locked in yet, set a placeholder SKU model
                  if (!scannedModel && smartResult.sku) {
                    setScannedModel({
                      extractedValue: `https://whatt.io/p/sku-${smartResult.sku}`,
                      isUnit: false,
                      raw: `https://whatt.io/p/sku-${smartResult.sku}`,
                      publicData: {
                        sku: smartResult.sku,
                        name: smartResult.name || `Model SKU ${smartResult.sku}`,
                        company: 'Technical Label',
                        isSmartPlaceholder: true
                      }
                    });
                  }
                } else {
                  // Check if it's a URL
                  const isUrl = /^https?:\/\//i.test(decodedText.trim());
                  if (isUrl) {
                    const unitSerial = getUnitIdentifier(decodedText);
                    const isModelOnly = decodedText.includes('whatt.io/p/') || 
                                       (!decodedText.includes('/SN/') && !decodedText.match(/(?:\?|&)(?:sn|serial|mac|uid)=/i) && !unitSerial);

                    if (unitSerial && !isModelOnly) {
                      setScannedUnit({
                        extractedValue: unitSerial,
                        isUnit: true,
                        raw: decodedText
                      });
                      setScanMessage(`🎉 Scanned Unit URL! S/N: ${unitSerial}`);
                    } else {
                      let brand = 'External Model';
                      let sku = 'External SKU';
                      try {
                        const urlObj = new URL(decodedText);
                        brand = urlObj.hostname;
                        const paths = urlObj.pathname.split('/').filter(Boolean);
                        if (paths.length > 0) sku = paths[paths.length - 1];
                      } catch(e) {}

                      setScannedModel({
                        extractedValue: decodedText,
                        isUnit: false,
                        raw: decodedText,
                        publicData: {
                          name: 'Scanned Model DPP',
                          company: brand,
                          sku: sku
                        }
                      });
                      setScanMessage(`🔗 Scanned Model DPP URL!`);
                    }
                  } else {
                    // Direct serial fallback
                    const unitSerial = getUnitIdentifier(decodedText);
                    if (unitSerial) {
                      setScannedUnit({
                        extractedValue: unitSerial,
                        isUnit: true,
                        raw: decodedText
                      });
                      setScanMessage(`🎉 Scanned Technical Serial: ${unitSerial}`);
                    } else {
                      setScannedModel({
                        extractedValue: decodedText,
                        isUnit: false,
                        raw: decodedText
                      });
                      setScanMessage(`📝 Scanned custom text!`);
                    }
                  }
                }
              }
            } else {
              // Barcode modes (GTIN, ASIN) are single-scan and exit immediately
              scannerRef.current?.stop().then(async () => {
                if (mode === 'GTIN') {
                   setIsInferencing(true);
                   try {
                      const res = await fetch(`https://api.upcitemdb.com/prod/trial/lookup?upc=${decodedText}`);
                      const data = await res.json();
                      if (data && data.items && data.items.length > 0) {
                         const item = data.items[0];
                         const title = item.title;
                         const publicData = {
                            name: title,
                            company: item.brand || item.publisher || 'Unknown Brand',
                            description: item.description || 'Public registry data retrieved from UPCitemdb.',
                            image: item.images && item.images.length > 0 ? item.images[0] : null,
                            isUnregistered: true,
                            sku: decodedText
                         };
                         onSuccess({ extractedValue: title || decodedText, isUnit: false, raw: `https://whatt.io/p/gtin-${decodedText}`, publicData });
                      } else {
                         onSuccess({ extractedValue: decodedText, isUnit: false, raw: `https://whatt.io/p/gtin-${decodedText}`, publicData: { name: `GTIN ${decodedText}`, isUnregistered: true, sku: decodedText } });
                      }
                   } catch (e) {
                      console.error("UPCitemdb failed", e);
                      onSuccess({ extractedValue: decodedText, isUnit: false, raw: `https://whatt.io/p/gtin-${decodedText}`, publicData: { name: `GTIN ${decodedText}`, isUnregistered: true, sku: decodedText } });
                   }
                } else if (mode === 'ASIN') {
                   onSuccess({ extractedValue: decodedText, isUnit: false, raw: `https://whatt.io/p/asin-${decodedText}`, publicData: { sku: decodedText, name: `ASIN ${decodedText}`, isUnregistered: true } });
                }
              }).catch(err => {
                console.error("Stop failed", err);
                onSuccess({ extractedValue: decodedText, isUnit: false, raw: decodedText });
              });
            }
          },
          () => {} // Ignore continuous scanning errors
        ).catch((err) => {
          console.error("Camera start failed", err);
          setError("Hardware blocked or browser denied camera permission.");
        });
      } catch(e) {
        // html5qrcode might throw if element not found
      }
    }, 100);

    return () => {
      clearTimeout(timer);
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().then(() => {
          stopAllCameraTracks();
        }).catch(() => {
          stopAllCameraTracks();
        });
      } else {
        stopAllCameraTracks();
      }
    };
  }, [onSuccess, mode]);

  const handleSkip = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      await scannerRef.current.stop().catch(console.error);
    }
    stopAllCameraTracks();
    setTimeout(() => {
      onSkip();
    }, 350);
  };

  const handleComplete = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      await scannerRef.current.stop().catch(console.error);
    }
    stopAllCameraTracks();
    setTimeout(() => {
      onSuccess({
        extractedValue: scannedUnit?.extractedValue || scannedModel?.extractedValue || '',
        isUnit: !!scannedUnit,
        raw: scannedUnit?.raw || scannedModel?.raw || '',
        publicData: scannedUnit?.publicData || scannedModel?.publicData,
        modelQr: scannedModel || undefined,
        unitQr: scannedUnit || undefined
      });
    }, 350);
  };

  return (
    <div className="flex-1 flex flex-col items-center p-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="text-center mb-4 w-full pt-2">
        <h2 className="font-orbitron text-lg text-[#00f0ff] text-glow uppercase tracking-widest">
          {mode === 'QR' ? 'Dual-QR Scanner' : mode === 'GTIN' ? 'GTIN Scanner' : 'ASIN Scanner'}
        </h2>
        <p className="font-rajdhani text-xs text-gray-400">
           {mode === 'QR' ? 'Scan both Model DPP & technical serial labels in one session' : mode === 'GTIN' ? 'Scan EAN/UPC Barcodes' : 'Scan Amazon FNSKU / ASIN Barcodes'}
        </p>
      </div>

      {/* DUAL-QR HUD status board */}
      {mode === 'QR' && (
        <div className="w-full max-w-sm grid grid-cols-2 gap-3 mb-4 animate-in fade-in zoom-in-95 duration-500">
          {/* Model DPP Slot */}
          <div className={`border p-3 rounded-lg bg-[#050505] transition-all flex flex-col items-center justify-center text-center relative overflow-hidden ${scannedModel ? 'border-[#00f0ff] shadow-[0_0_10px_rgba(0,240,255,0.2)]' : 'border-gray-800 opacity-60'}`}>
            {scannedModel && (
              <div className="absolute top-1.5 right-1.5 bg-[#00f0ff]/10 p-0.5 rounded-full">
                <Check className="w-3 h-3 text-[#00f0ff]" />
              </div>
            )}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 ${scannedModel ? 'bg-[#00f0ff]/10 text-[#00f0ff]' : 'bg-gray-900 text-gray-500 border border-dashed border-gray-700 animate-pulse'}`}>
              <ScanLine className="w-4 h-4" />
            </div>
            <span className="font-orbitron text-[9px] uppercase tracking-widest text-gray-400">Model DPP Link</span>
            <span className="font-chakra text-[10px] text-white mt-1 truncate w-full max-w-[120px] font-bold">
              {scannedModel ? (scannedModel.publicData?.sku || 'DPP URL LOCKED') : 'Awaiting Scan...'}
            </span>
          </div>

          {/* Unit Identity Slot */}
          <div className={`border p-3 rounded-lg bg-[#050505] transition-all flex flex-col items-center justify-center text-center relative overflow-hidden ${scannedUnit ? 'border-[#00ff9d] shadow-[0_0_10px_rgba(0,255,157,0.2)]' : 'border-gray-800 opacity-60'}`}>
            {scannedUnit && (
              <div className="absolute top-1.5 right-1.5 bg-[#00ff9d]/10 p-0.5 rounded-full">
                <Check className="w-3 h-3 text-[#00ff9d]" />
              </div>
            )}
            <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 ${scannedUnit ? 'bg-[#00ff9d]/10 text-[#00ff9d]' : 'bg-gray-900 text-gray-500 border border-dashed border-gray-700 animate-pulse'}`}>
              <ShieldCheck className="w-4 h-4" />
            </div>
            <span className="font-orbitron text-[9px] uppercase tracking-widest text-gray-400">
              {scannedUnit?.publicData?.lot ? 'Unit Batch / Lot' : 'Unit Serial / MAC'}
            </span>
            <span className="font-chakra text-[10px] text-white mt-1 truncate w-full max-w-[120px] font-bold">
              {scannedUnit ? (scannedUnit.extractedValue || 'MAC LOCKED') : 'Awaiting Scan...'}
            </span>
          </div>
        </div>
      )}

      <div className="relative border border-[#00f0ff]/50 bg-[#050505] p-2 rounded-lg max-w-sm w-full aspect-square box-glow">
        <div id="wizard-qr-reader" className="w-full h-full bg-black rounded overflow-hidden flex flex-col items-center justify-center relative">
           {error && <ScanLine className="w-16 h-16 text-gray-800 absolute opacity-50" />}
           {isInferencing && (
             <div className="absolute inset-0 bg-black/80 z-20 flex flex-col items-center justify-center">
                <div className="w-8 h-8 border-2 border-[#00f0ff] border-t-transparent rounded-full animate-spin mb-4"></div>
                <span className="font-orbitron text-xs tracking-widest text-[#00f0ff] animate-pulse">RESOLVING GTIN API...</span>
             </div>
           )}
        </div>
        
        {!error && (
          <div className="absolute inset-0 pointer-events-none border border-[#00f0ff]/20">
            <div className="absolute inset-x-0 h-[2px] bg-[#00f0ff]/50 shadow-[0_0_10px_2px_#00f0ff] animate-pulse-slow top-1/2"></div>
          </div>
        )}
      </div>

      {scanMessage && (
        <div className="mt-4 px-4 py-2 border border-[#00ff9d]/30 bg-[#00ff9d]/5 rounded-full font-chakra text-[11px] text-[#00ff9d] text-center shadow-[0_0_10px_rgba(0,255,157,0.1)] animate-pulse">
          {scanMessage}
        </div>
      )}

      {error ? (
        <div className="mt-4 p-4 bg-red-950/40 border border-red-500/50 rounded-xl flex flex-col items-center gap-3 w-full max-w-sm box-glow-action relative overflow-hidden shadow-[0_0_25px_rgba(239,68,68,0.25)]">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500"></div>
          <div className="flex items-start gap-3 w-full">
            <div className="p-2 bg-red-500/20 rounded-lg shrink-0">
               <AlertTriangle className="text-red-400 w-5 h-5" />
            </div>
            <div className="text-left">
               <h3 className="font-orbitron text-red-400 font-bold uppercase tracking-wider text-xs">Camera Access Blocked</h3>
               <p className="font-rajdhani text-xs text-gray-300 mt-1 leading-tight">
                 Your browser blocked camera permission for <span className="text-cyan-300 font-semibold">{window.location.hostname || 'this app'}</span>.
               </p>
            </div>
          </div>

          <div className="w-full p-3 bg-black/60 rounded-lg border border-white/10 text-left font-rajdhani text-xs text-gray-300 space-y-1">
            <p className="font-semibold text-white">How to enable on iPhone / Safari:</p>
            <p className="text-gray-400">1. Tap the <strong className="text-cyan-300">aA</strong> icon in the Safari address bar.</p>
            <p className="text-gray-400">2. Tap <strong className="text-cyan-300">Website Settings</strong>.</p>
            <p className="text-gray-400">3. Set <strong className="text-cyan-300">Camera</strong> to <strong className="text-emerald-400">Allow</strong>, then tap Retry.</p>
          </div>

          <div className="flex flex-col gap-2 w-full mt-1">
            <button 
               onClick={() => window.location.reload()}
               className="w-full py-3 bg-gradient-to-r from-cyan-500 via-emerald-500 to-cyan-500 text-black font-orbitron font-black text-xs tracking-widest rounded-lg shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
               RELOAD & REQUEST CAMERA
            </button>
            <button 
               onClick={handleSkip}
               className="w-full py-2.5 bg-transparent border border-gray-700 text-gray-400 font-orbitron text-[11px] tracking-wider transition-colors hover:text-white rounded-lg flex items-center justify-center gap-1.5"
            >
               <ChevronLeft className="w-3.5 h-3.5" /> RETURN TO DASHBOARD
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 text-[#00f0ff]/60 font-chakra text-xs">
          <ShieldCheck className="w-4 h-4" />
          <span>Camera active & auto-routing</span>
        </div>
      )}

      <div className="mt-auto pt-6 w-full max-w-sm flex flex-col gap-3">
        {mode === 'QR' && (
          <button 
            disabled={!scannedModel && !scannedUnit}
            onClick={handleComplete}
            className={`w-full py-4 rounded font-orbitron font-bold text-xs tracking-widest transition-all flex items-center justify-center gap-2 border ${
              scannedModel || scannedUnit
                ? 'bg-transparent border-[#00ff9d] text-[#00ff9d] hover:bg-[#00ff9d]/10 shadow-[0_0_15px_rgba(0,255,157,0.3)] cursor-pointer'
                : 'bg-transparent border-gray-800 text-gray-600 cursor-not-allowed'
            }`}
          >
            [ COMPLETE SCAN CYCLE ]
          </button>
        )}

        {mode === 'GTIN' && (
          <button 
            onClick={() => onSuccess({ extractedValue: 'X0029D2DA9', isUnit: false, raw: 'https://whatt.io/p/gtin-X0029D2DA9', publicData: { sku: 'X0029D2DA9', name: 'DEMO GTIN (Reolink)' } })}
            className="w-full py-4 bg-[#0a0a0a] border border-indigo-400/30 rounded font-orbitron text-xs tracking-widest text-indigo-400 hover:bg-indigo-400/10 transition-colors"
          >
            [ DEMO SCAN: GTIN ]
          </button>
        )}
        {mode === 'ASIN' && (
          <button 
            onClick={() => onSuccess({ extractedValue: 'B08F2G9865', isUnit: false, raw: 'https://whatt.io/p/asin-B08F2G9865', publicData: { sku: 'B08F2G9865', name: 'DEMO ASIN', isUnregistered: true } })}
            className="w-full py-4 bg-[#0a0a0a] border border-rose-500/30 rounded font-orbitron text-xs tracking-widest text-rose-500 hover:bg-rose-500/10 transition-colors"
          >
            [ DEMO SCAN: ASIN ]
          </button>
        )}
        
        {mode === 'QR' && (
          <div className="flex gap-2">
            <button 
              onClick={() => {
                setScannedModel({
                  extractedValue: 'https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802',
                  isUnit: false,
                  raw: 'https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802',
                  publicData: { sku: 'RLC-810A', name: 'Reolink 810A PoE Cam', company: 'Reolink' }
                });
                setScannedUnit({
                  extractedValue: '53:32:EB:9A:00:23',
                  isUnit: true,
                  raw: 'Product: Reolink Camera SE; MAC: 53:32:EB:9A:00:23; ArtNr: 987654',
                  publicData: {
                    sku: '987654',
                    name: 'Reolink Camera SE',
                    company: 'Technical Label',
                    isSmartParsed: true,
                    mac: '53:32:EB:9A:00:23'
                  }
                });
                setScanMessage('💡 Demo Scanned both Model & Smart Unit QRs successfully!');
              }}
              className="flex-1 py-2 bg-[#050505] border border-[#00f0ff]/20 rounded font-chakra text-[9px] tracking-widest text-[#00f0ff]/70 hover:text-[#00f0ff] hover:bg-[#00f0ff]/5 transition-colors uppercase"
            >
              [ Demo: Smart QR ]
            </button>
            <button 
              onClick={() => {
                setScannedModel({
                  extractedValue: 'https://id.whatt.io/8013/PRD-26-00114',
                  isUnit: false,
                  raw: 'https://id.whatt.io/8013/PRD-26-00114',
                  publicData: { sku: 'PRD-26-00114', name: 'Component Part PRD-26', company: 'Component/Part ID (CPID)' }
                });
                setScannedUnit({
                  extractedValue: 'BATCH-01',
                  isUnit: true,
                  raw: 'https://id.whatt.io/8013/PRD-26-00114/10/BATCH-01',
                  publicData: {
                    sku: 'PRD-26-00114',
                    name: 'Batch Lot (BATCH-01)',
                    company: 'Component/Part ID (CPID)',
                    isSmartParsed: true,
                    lot: 'BATCH-01'
                  }
                });
                setScanMessage('💡 Demo Scanned GS1 Digital Link with CPID & Lot successfully!');
              }}
              className="flex-1 py-2 bg-[#050505] border border-[#00ff9d]/20 rounded font-chakra text-[9px] tracking-widest text-[#00ff9d]/70 hover:text-[#00ff9d] hover:bg-[#00ff9d]/5 transition-colors uppercase"
            >
              [ Demo: GS1 Link ]
            </button>
          </div>
        )}

        {!error && (
          <button 
            onClick={handleSkip}
            className="w-full py-4 bg-white/5 border border-white/20 rounded font-orbitron text-xs tracking-widest text-white hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
          >
            <ChevronLeft className="w-4 h-4" /> RETURN TO DASHBOARD
          </button>
        )}
      </div>
    </div>
  );
}
