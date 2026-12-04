/**
 * DPP Carrier Lens - Edge Data Lake Service
 * 
 * Intercepts physical sensor identifiers (GTIN, ASIN, S/N, MAC, OCR) and resolves 
 * them to canonical Digital Product Passport (DPP) URLs without vendor lock-in.
 */

interface DataLakeEntry {
  gtin?: string;
  asin?: string;
  modelUrl: string;
}

const seedData: DataLakeEntry[] = [
  {
    gtin: "X0029D2DA9",
    modelUrl: "https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802"
  },
  {
    gtin: "0886111306385",
    modelUrl: "https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802"
  }
];

class DataLakeService {
  private registry: DataLakeEntry[];
  // Vector / Alias Graph
  // Maps a visual embedding/feature string to a deterministic anchor URL
  private aliasGraph: Map<string, string>;

  constructor() {
    this.registry = [...seedData];
    this.aliasGraph = new Map<string, string>();
    try {
      const stored = localStorage.getItem('carrier_lens_mappings') || localStorage.getItem('whatt_datalake_aliases');
      if (stored) {
        const parsed = JSON.parse(stored);
        Object.keys(parsed).forEach(key => {
          this.aliasGraph.set(key, parsed[key]);
        });
        console.log(`[CarrierLens DataLake] Hydrated ${Object.keys(parsed).length} persistent mappings from LocalStorage.`);
      }
    } catch(e) {
      console.error("Failed to hydrate from LocalStorage", e);
    }
  }

  /**
   * Supervised Learning Linker
   * Permanently links a probabilistic alias (like an AI vision embedding) to a deterministic Anchor URL
   */
  linkAliasToAnchor(type: 'GTIN' | 'ASIN' | 'AI_INFERENCE', visualFeature: string, anchorUrl: string) {
    if (!visualFeature || !anchorUrl) return;
    
    const aliasKey = `${type}:${visualFeature}`;
    console.log(`[CarrierLens DataLake] Linking [${type}] '${visualFeature}' -> ${anchorUrl}`);
    this.aliasGraph.set(aliasKey, anchorUrl);

    // 1. Persist to LocalStorage
    try {
      const stored = localStorage.getItem('carrier_lens_mappings') || localStorage.getItem('whatt_datalake_aliases') || '{}';
      const parsed = JSON.parse(stored);
      parsed[aliasKey] = anchorUrl;
      localStorage.setItem('carrier_lens_mappings', JSON.stringify(parsed));
    } catch(e) {
      console.error("Failed to write mapping to LocalStorage", e);
    }

    // 2. Sync with backend Neon Database mappings API
    fetch('/api/mappings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        raw_identifier: visualFeature,
        identifier_type: type,
        target_dpp_url: anchorUrl,
        product_name: type === 'AI_INFERENCE' ? visualFeature : undefined,
        source: 'AI_AGENT_SUPERVISED'
      })
    }).then(async res => {
      if (res.ok) {
        console.log(`[DataLake] Persistent mapping synced successfully.`);
      } else {
        const errText = await res.text();
        console.error(`[DataLake] Persistent mapping sync failed (HTTP ${res.status}):`, errText);
      }
    }).catch(err => {
      console.error(`[DataLake] Persistent mapping sync network error:`, err);
    });
  }

  /**
   * Synchronous fallback (uses local mock seed)
   */
  resolveIdentifier(type: 'GTIN' | 'ASIN' | 'AI_INFERENCE', value: string): string | null {
    if (!value) return null;
    
    // 1. Check Vector/Alias Graph first (for AI learning)
    const aliasKey = `${type}:${value}`;
    if (this.aliasGraph.has(aliasKey)) {
       console.log(`[DataLake] Vector Match Found! Resolving '${value}' to Anchor: ${this.aliasGraph.get(aliasKey)}`);
       return this.aliasGraph.get(aliasKey)!;
    }

    // 2. Check standard deterministic registry
    for (const entry of this.registry) {
      if (type === 'GTIN' && entry.gtin === value) {
        return entry.modelUrl;
      }
      if (type === 'ASIN' && entry.asin === value) {
        return entry.modelUrl;
      }
    }
    return null;
  }

  /**
   * Asynchronous fetch from the Edge Data Lake backend
   */
  async resolveIdentifierAsync(type: 'GTIN' | 'ASIN' | 'AI_INFERENCE', value: string): Promise<string | null> {
    if (!value) return null;
    try {
      const res = await fetch(`/api/resolve?type=${type}&value=${value}`);
      if (res.ok) {
        const { data } = await res.json();
        return data.target_dpp_url;
      }
    } catch (e) {
      console.error("Data Lake API fetch failed. Falling back to local cache.", e);
    }
    // Fallback to synchronous local cache if API fails or isn't running
    return this.resolveIdentifier(type, value);
  }
}

export const DataLake = new DataLakeService();
