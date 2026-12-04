export interface Gs1AIInfo {
  label: string;
  name: string;
  isPrimaryKey: boolean;
}

// Full registry of standard GS1 Application Identifiers (AIs) with numeric & alphanumeric mapping
export const GS1_AI_MAP: Record<string, Gs1AIInfo> = {
  // Primary Keys
  '01': { label: 'gtin', name: 'Global Trade Item Number (GTIN)', isPrimaryKey: true },
  'gtin': { label: 'gtin', name: 'Global Trade Item Number (GTIN)', isPrimaryKey: true },
  
  '8013': { label: 'cpid', name: 'Component/Part ID (CPID)', isPrimaryKey: true },
  'cpid': { label: 'cpid', name: 'Component/Part ID (CPID)', isPrimaryKey: true },
  
  '414': { label: 'gln', name: 'Global Location Number (GLN)', isPrimaryKey: true },
  'gln': { label: 'gln', name: 'Global Location Number (GLN)', isPrimaryKey: true },
  
  '8004': { label: 'giai', name: 'Global Individual Asset Identifier (GIAI)', isPrimaryKey: true },
  'giai': { label: 'giai', name: 'Global Individual Asset Identifier (GIAI)', isPrimaryKey: true },
  
  '8003': { label: 'grai', name: 'Global Returnable Asset Identifier (GRAI)', isPrimaryKey: true },
  'grai': { label: 'grai', name: 'Global Returnable Asset Identifier (GRAI)', isPrimaryKey: true },

  '8018': { label: 'gsin', name: 'Global Shipment Identification Number (GSIN)', isPrimaryKey: true },
  'gsin': { label: 'gsin', name: 'Global Shipment Identification Number (GSIN)', isPrimaryKey: true },

  '8007': { label: 'gsrn', name: 'Global Service Relation Number (GSRN)', isPrimaryKey: true },
  'gsrn': { label: 'gsrn', name: 'Global Service Relation Number (GSRN)', isPrimaryKey: true },

  '8017': { label: 'gsrnp', name: 'Global Service Relation Number Provider (GSRNP)', isPrimaryKey: true },
  'gsrnp': { label: 'gsrnp', name: 'Global Service Relation Number Provider (GSRNP)', isPrimaryKey: true },

  '253': { label: 'gdti', name: 'Global Document Type Identifier (GDTI)', isPrimaryKey: true },
  'gdti': { label: 'gdti', name: 'Global Document Type Identifier (GDTI)', isPrimaryKey: true },

  '250': { label: 'itip', name: 'Individual Trade Item Piece (ITIP)', isPrimaryKey: true },
  'itip': { label: 'itip', name: 'Individual Trade Item Piece (ITIP)', isPrimaryKey: true },

  '255': { label: 'sgcn', name: 'Serialised Global Coupon Number (SGCN)', isPrimaryKey: true },
  'sgcn': { label: 'sgcn', name: 'Serialised Global Coupon Number (SGCN)', isPrimaryKey: true },

  '8019': { label: 'cpid', name: 'Component/Part ID (CPID)', isPrimaryKey: true }, // Alias for 8013 sometimes

  // Key Qualifiers
  '21': { label: 'ser', name: 'Serial Number', isPrimaryKey: false },
  'ser': { label: 'ser', name: 'Serial Number', isPrimaryKey: false },
  
  '10': { label: 'lot', name: 'Batch/Lot Number', isPrimaryKey: false },
  'lot': { label: 'lot', name: 'Batch/Lot Number', isPrimaryKey: false },
  
  '22': { label: 'cpv', name: 'Consumer Product Variant', isPrimaryKey: false },
  'cpv': { label: 'cpv', name: 'Consumer Product Variant', isPrimaryKey: false },

  '251': { label: 'uic', name: 'Unique Identification Code', isPrimaryKey: false },
  'uic': { label: 'uic', name: 'Unique Identification Code', isPrimaryKey: false },

  // Attributes / Dates
  '11': { label: 'mfgDate', name: 'Manufacturing Date', isPrimaryKey: false },
  'mfgdate': { label: 'mfgDate', name: 'Manufacturing Date', isPrimaryKey: false },
  
  '17': { label: 'useBy', name: 'Expiry Date', isPrimaryKey: false },
  'useby': { label: 'useBy', name: 'Expiry Date', isPrimaryKey: false },
  
  '15': { label: 'bestBefore', name: 'Best Before Date', isPrimaryKey: false },
  'bestbefore': { label: 'bestBefore', name: 'Best Before Date', isPrimaryKey: false },

  '13': { label: 'packDate', name: 'Packaging Date', isPrimaryKey: false },
  'packdate': { label: 'packDate', name: 'Packaging Date', isPrimaryKey: false },

  '422': { label: 'countryOfOrigin', name: 'Country of Origin', isPrimaryKey: false },
  'countryoforigin': { label: 'countryOfOrigin', name: 'Country of Origin', isPrimaryKey: false }
};

export interface Gs1DigitalLinkResult {
  isGs1: boolean;
  primaryKey?: {
    key: string;      // E.g. "8013" or "01"
    label: string;    // E.g. "cpid" or "gtin"
    name: string;     // E.g. "Component/Part ID (CPID)"
    value: string;    // E.g. "PRD-26-00114"
  };
  qualifiers: Record<string, string>; // E.g. { lot: "BATCH-01", ser: "12345" }
  metadata: Record<string, string>;   // E.g. { mfgDate: "260527" }
  rawText: string;
}

/**
 * Parses a string to determine if it is a GS1 Digital Link and decodes it.
 */
export function parseGs1DigitalLink(text: string): Gs1DigitalLinkResult {
  const result: Gs1DigitalLinkResult = {
    isGs1: false,
    qualifiers: {},
    metadata: {},
    rawText: text
  };

  const trimmed = text.trim();
  if (!/^https?:\/\//i.test(trimmed)) {
    return result;
  }

  try {
    const urlObj = new URL(trimmed);
    const segments = urlObj.pathname.split('/').filter(Boolean);

    if (segments.length < 2) {
      return result;
    }

    // GS1 Digital Link format dictates: the first segment after domain is the primary key type (e.g. 01 or gtin)
    const firstKey = segments[0].toLowerCase();
    const primaryAI = GS1_AI_MAP[firstKey];

    if (!primaryAI || !primaryAI.isPrimaryKey) {
      return result;
    }

    result.isGs1 = true;
    result.primaryKey = {
      key: firstKey,
      label: primaryAI.label,
      name: primaryAI.name,
      value: decodeURIComponent(segments[1])
    };

    // Parse remaining path segments in pairs: /key/value/key/value
    let i = 2;
    while (i < segments.length) {
      const key = segments[i].toLowerCase();
      const val = segments[i + 1];
      
      if (val) {
        const aiInfo = GS1_AI_MAP[key];
        const decodedVal = decodeURIComponent(val);
        
        if (aiInfo) {
          if (aiInfo.label === 'ser' || aiInfo.label === 'lot' || aiInfo.label === 'cpv' || aiInfo.label === 'uic') {
            result.qualifiers[aiInfo.label] = decodedVal;
          } else {
            result.metadata[aiInfo.label] = decodedVal;
          }
        } else {
          // Keep unknown parameters under their raw key
          result.metadata[key] = decodedVal;
        }
        i += 2;
      } else {
        i += 1;
      }
    }

    // Parse query parameters as GS1 qualifiers or attributes
    urlObj.searchParams.forEach((val, key) => {
      const lowerKey = key.toLowerCase();
      const aiInfo = GS1_AI_MAP[lowerKey];
      
      if (aiInfo) {
        if (aiInfo.label === 'ser' || aiInfo.label === 'lot' || aiInfo.label === 'cpv' || aiInfo.label === 'uic') {
          result.qualifiers[aiInfo.label] = val;
        } else {
          result.metadata[aiInfo.label] = val;
        }
      } else {
        // Fallback for custom parameters
        result.metadata[key] = val;
      }
    });

  } catch (e) {
    console.error("Failed to parse GS1 Digital Link:", e);
  }

  return result;
}
