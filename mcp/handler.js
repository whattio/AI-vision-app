/**
 * whatt.io AI Vision (My Product Passports) — MCP Execution Handler
 * https://github.com/whattio/AI-vision-app
 *
 * Executes MCP tool calls against the Data Lake, GS1 resolver, SSRF proxy, and Gemini Multimodal AI.
 * Copyright (c) 2026 Asgaard Technology / whatt.io (created by Stefan Larsson)
 * License: GNU AGPLv3 + Dual Commercial License (see LICENSE and COMMERCIAL-LICENSE.md)
 */

import { GoogleGenAI } from '@google/genai';
import { neon } from '@neondatabase/serverless';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, '../.env'),
  quiet: true
});

// In-memory cache & fallback seed mappings for zero-config mode
const MEMORY_MAPPINGS = [
  {
    id: "seed-1",
    raw_identifier: "0886111306385",
    identifier_type: "GTIN",
    target_dpp_url: "https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802",
    product_name: "Reolink RLC-810A 4K PoE Camera",
    brand: "Reolink",
    confidence_score: 1.0,
    source: "SEED_CATALOG",
    created_at: new Date("2026-01-01T00:00:00Z").toISOString()
  },
  {
    id: "seed-2",
    raw_identifier: "X0029D2DA9",
    identifier_type: "ASIN",
    target_dpp_url: "https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802",
    product_name: "Reolink RLC-810A 4K PoE Camera",
    brand: "Reolink",
    confidence_score: 1.0,
    source: "SEED_LOGISTICS",
    created_at: new Date("2026-01-01T00:00:00Z").toISOString()
  },
  {
    id: "seed-3",
    raw_identifier: "9527000100012",
    identifier_type: "SERIAL",
    target_dpp_url: "https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802",
    product_name: "Reolink RLC-810A (Laser Etched Chassis)",
    brand: "Reolink",
    confidence_score: 0.95,
    source: "SEED_ENGRAVING",
    created_at: new Date("2026-01-01T00:00:00Z").toISOString()
  },
  {
    id: "seed-4",
    raw_identifier: "EC:71:DB:44:A1:02",
    identifier_type: "MAC",
    target_dpp_url: "https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802",
    product_name: "Reolink RLC-810A (PCB Ethernet Interface)",
    brand: "Reolink",
    confidence_score: 0.95,
    source: "SEED_HARDWARE_MAC",
    created_at: new Date("2026-01-01T00:00:00Z").toISOString()
  }
];

function getDatabaseClient() {
  if (process.env.DATABASE_URL) {
    try {
      return neon(process.env.DATABASE_URL);
    } catch {
      return null;
    }
  }
  return null;
}

// GS1 Application Identifier helper definitions
const GS1_MAP = {
  '01': { label: 'gtin', name: 'Global Trade Item Number (GTIN)', isPrimaryKey: true },
  '8013': { label: 'cpid', name: 'Component/Part ID (CPID)', isPrimaryKey: true },
  '414': { label: 'gln', name: 'Global Location Number (GLN)', isPrimaryKey: true },
  '8004': { label: 'giai', name: 'Global Individual Asset Identifier (GIAI)', isPrimaryKey: true },
  '8003': { label: 'grai', name: 'Global Returnable Asset Identifier (GRAI)', isPrimaryKey: true },
  '21': { label: 'ser', name: 'Serial Number', isPrimaryKey: false },
  '10': { label: 'lot', name: 'Batch/Lot Number', isPrimaryKey: false },
  '22': { label: 'cpv', name: 'Consumer Product Variant', isPrimaryKey: false },
  '11': { label: 'mfgDate', name: 'Manufacturing Date', isPrimaryKey: false }
};

function parseGs1Uri(rawUrl) {
  try {
    const url = new URL(rawUrl);
    const pathname = url.pathname;
    const segments = pathname.split('/').filter(Boolean);
    const attributes = [];
    let domain = url.origin;
    let primaryKey = null;

    let i = 0;
    while (i < segments.length) {
      const aiKey = segments[i].toLowerCase();
      const nextVal = segments[i + 1];

      let recognizedAi = null;
      if (GS1_MAP[aiKey]) {
        recognizedAi = { key: aiKey, ...GS1_MAP[aiKey] };
      } else {
        const found = Object.entries(GS1_MAP).find(([, v]) => v.label.toLowerCase() === aiKey);
        if (found) recognizedAi = { key: found[0], ...found[1] };
      }

      if (recognizedAi && nextVal !== undefined) {
        const attr = {
          ai: recognizedAi.key,
          label: recognizedAi.label,
          name: recognizedAi.name,
          value: decodeURIComponent(nextVal),
          isPrimaryKey: recognizedAi.isPrimaryKey
        };
        attributes.push(attr);
        if (recognizedAi.isPrimaryKey && !primaryKey) {
          primaryKey = attr;
        }
        i += 2;
      } else {
        i += 1;
      }
    }

    url.searchParams.forEach((val, key) => {
      const cleanKey = key.replace(/^\(|\)$/g, '').toLowerCase();
      let recognizedAi = null;
      if (GS1_MAP[cleanKey]) {
        recognizedAi = { key: cleanKey, ...GS1_MAP[cleanKey] };
      } else {
        const found = Object.entries(GS1_MAP).find(([, v]) => v.label.toLowerCase() === cleanKey);
        if (found) recognizedAi = { key: found[0], ...found[1] };
      }

      if (recognizedAi) {
        const attr = {
          ai: recognizedAi.key,
          label: recognizedAi.label,
          name: recognizedAi.name,
          value: val,
          isPrimaryKey: recognizedAi.isPrimaryKey
        };
        attributes.push(attr);
        if (recognizedAi.isPrimaryKey && !primaryKey) {
          primaryKey = attr;
        }
      }
    });

    return {
      isValidGs1DigitalLink: attributes.length > 0,
      domain,
      primaryKey,
      attributes,
      openProtocolDetails: {
        isUniversalLink: !!primaryKey,
        detectedProtocol: attributes.length > 0 ? "GS1 Digital Link URI" : "NON_GS1_URI"
      }
    };
  } catch (err) {
    return {
      isValidGs1DigitalLink: false,
      error: `Invalid URI format: ${err.message}`
    };
  }
}

function detectCarrierType(id) {
  const clean = id.trim();
  if (/^https?:\/\//i.test(clean)) {
    if (clean.includes('/01/') || clean.includes('/gtin/') || clean.includes('/8013/')) {
      return 'GS1_DIGITAL_LINK';
    }
    return 'QR';
  }
  if (/^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/.test(clean)) {
    return 'MAC';
  }
  if (/^\d{8}$|^\d{12,14}$/.test(clean)) {
    return 'GTIN';
  }
  if (/^B0[0-9A-Z]{8}$/i.test(clean) || /^X00[0-9A-Z]{7}$/i.test(clean)) {
    return 'ASIN';
  }
  return 'SERIAL';
}

function validateUrlForSsrf(targetUrl) {
  const parsed = new URL(targetUrl);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only HTTP and HTTPS protocols are permitted.');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname.endsWith('.internal') ||
    hostname.endsWith('.local') ||
    /^192\.168\./.test(hostname) ||
    /^10\./.test(hostname) ||
    /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname)
  ) {
    throw new Error(`SSRF Protection: Access to private or loopback target '${hostname}' is forbidden.`);
  }
  return parsed;
}

export async function executeVisionTool(name, args = {}) {
  const sql = getDatabaseClient();

  switch (name) {
    // -------------------------------------------------------------------------
    // 1. vision_resolve_carrier
    // -------------------------------------------------------------------------
    case "vision_resolve_carrier": {
      const rawId = (args.identifier || "").trim();
      if (!rawId) throw new Error("Missing 'identifier' argument");

      let carrierType = args.type && args.type !== "AUTO" ? args.type : detectCarrierType(rawId);

      // Special handling if resolving a full GS1 Digital Link
      let parsedGs1 = null;
      if (carrierType === "GS1_DIGITAL_LINK" || (carrierType === "QR" && rawId.includes('/01/'))) {
        parsedGs1 = parseGs1Uri(rawId);
        if (parsedGs1.primaryKey?.value) {
          // If we have extracted GTIN from GS1 Link, resolve by GTIN as secondary fallback
          carrierType = "GS1_DIGITAL_LINK";
        }
      }

      // 1. Check PostgreSQL Database if available
      if (sql) {
        try {
          const directMatch = await sql`
            SELECT target_dpp_url, product_name, brand, thumbnail_url, confidence_score, source
            FROM asset_mappings
            WHERE (raw_identifier = ${rawId} AND identifier_type = ${carrierType})
               OR (raw_identifier = ${rawId})
            LIMIT 1
          `;
          if (directMatch.length > 0) {
            return {
              resolved: true,
              dataCarrier: { raw_identifier: rawId, detected_type: carrierType },
              dpp: directMatch[0],
              gs1Metadata: parsedGs1
            };
          }

          // If GS1 link, try looking up by extracted primary key
          if (parsedGs1?.primaryKey?.value) {
            const gtinMatch = await sql`
              SELECT target_dpp_url, product_name, brand, thumbnail_url, confidence_score, source
              FROM asset_mappings
              WHERE raw_identifier = ${parsedGs1.primaryKey.value}
              LIMIT 1
            `;
            if (gtinMatch.length > 0) {
              return {
                resolved: true,
                resolvedVia: "GS1_PRIMARY_KEY_LOOKUP",
                dataCarrier: { raw_identifier: rawId, detected_type: carrierType, extractedPrimaryKey: parsedGs1.primaryKey },
                dpp: gtinMatch[0],
                gs1Metadata: parsedGs1
              };
            }
          }
        } catch (dbErr) {
          console.warn("[MCP] DB lookup failed, falling back to memory:", dbErr.message);
        }
      }

      // 2. In-memory / Seed Fallback
      let match = MEMORY_MAPPINGS.find(m => 
        (m.raw_identifier.toLowerCase() === rawId.toLowerCase() && (carrierType === "AUTO" || m.identifier_type === carrierType)) ||
        m.raw_identifier.toLowerCase() === rawId.toLowerCase()
      );

      if (!match && parsedGs1?.primaryKey?.value) {
        match = MEMORY_MAPPINGS.find(m => m.raw_identifier === parsedGs1.primaryKey.value);
      }

      if (match) {
        return {
          resolved: true,
          mode: sql ? "DATABASE_MISS_FALLBACK_SEED" : "ZERO_CONFIG_MEMORY_MODE",
          dataCarrier: { raw_identifier: rawId, detected_type: carrierType },
          dpp: match,
          gs1Metadata: parsedGs1
        };
      }

      // If it is a direct DPP URL itself, return it as self-resolving
      if (/^https?:\/\//i.test(rawId)) {
        return {
          resolved: true,
          resolvedVia: "DIRECT_DPP_URL_CARRIER",
          dataCarrier: { raw_identifier: rawId, detected_type: "DIRECT_URL" },
          dpp: {
            target_dpp_url: rawId,
            product_name: "Direct URI Carrier Target",
            brand: new URL(rawId).hostname,
            confidence_score: 1.0,
            source: "DIRECT_URI"
          },
          gs1Metadata: parsedGs1
        };
      }

      return {
        resolved: false,
        message: `Physical data carrier '${rawId}' (type: ${carrierType}) has no recorded DPP mapping in the Data Lake. You can register it using 'vision_register_mapping'.`,
        detected_type: carrierType
      };
    }

    // -------------------------------------------------------------------------
    // 2. vision_register_mapping
    // -------------------------------------------------------------------------
    case "vision_register_mapping": {
      const { raw_identifier, identifier_type, target_dpp_url, product_name, brand, confidence_score, source } = args;
      if (!raw_identifier || !identifier_type || !target_dpp_url) {
        throw new Error("Missing required arguments: raw_identifier, identifier_type, target_dpp_url");
      }

      const score = typeof confidence_score === 'number' ? confidence_score : 0.85;
      const src = source || "AI_AGENT_MCP";

      if (sql) {
        try {
          const inserted = await sql`
            INSERT INTO asset_mappings (raw_identifier, identifier_type, target_dpp_url, product_name, brand, source, confidence_score)
            VALUES (${raw_identifier}, ${identifier_type}, ${target_dpp_url}, ${product_name || 'Mapped Model'}, ${brand || 'Unknown Brand'}, ${src}, ${score})
            ON CONFLICT (raw_identifier, identifier_type) DO UPDATE
            SET target_dpp_url = EXCLUDED.target_dpp_url,
                product_name = COALESCE(EXCLUDED.product_name, asset_mappings.product_name),
                brand = COALESCE(EXCLUDED.brand, asset_mappings.brand),
                confidence_score = GREATEST(asset_mappings.confidence_score, EXCLUDED.confidence_score),
                updated_at = NOW()
            RETURNING *
          `;
          return {
            success: true,
            storage: "POSTGRESQL_DATALAKE",
            record: inserted[0]
          };
        } catch (dbErr) {
          console.warn("[MCP] Database insert failed, falling back to local memory:", dbErr.message);
        }
      }

      // Memory cache save
      const record = {
        id: `mem-${Date.now()}`,
        raw_identifier,
        identifier_type,
        target_dpp_url,
        product_name: product_name || "Mapped Model",
        brand: brand || "Unknown Brand",
        confidence_score: score,
        source: src,
        created_at: new Date().toISOString()
      };
      MEMORY_MAPPINGS.push(record);

      return {
        success: true,
        storage: "LOCAL_MEMORY_CACHE",
        record
      };
    }

    // -------------------------------------------------------------------------
    // 3. vision_search_mappings
    // -------------------------------------------------------------------------
    case "vision_search_mappings": {
      const query = (args.query || "").toLowerCase().trim();
      const typeFilter = args.type && args.type !== "ALL" ? args.type : null;
      const limit = Math.min(Math.max(args.limit || 20, 1), 100);

      if (sql) {
        try {
          let rows;
          if (query && typeFilter) {
            rows = await sql`
              SELECT * FROM asset_mappings
              WHERE identifier_type = ${typeFilter}
                AND (raw_identifier ILIKE ${'%' + query + '%'} OR product_name ILIKE ${'%' + query + '%'} OR brand ILIKE ${'%' + query + '%'})
              ORDER BY created_at DESC LIMIT ${limit}
            `;
          } else if (query) {
            rows = await sql`
              SELECT * FROM asset_mappings
              WHERE raw_identifier ILIKE ${'%' + query + '%'} OR product_name ILIKE ${'%' + query + '%'} OR brand ILIKE ${'%' + query + '%'}
              ORDER BY created_at DESC LIMIT ${limit}
            `;
          } else if (typeFilter) {
            rows = await sql`
              SELECT * FROM asset_mappings
              WHERE identifier_type = ${typeFilter}
              ORDER BY created_at DESC LIMIT ${limit}
            `;
          } else {
            rows = await sql`
              SELECT * FROM asset_mappings
              ORDER BY created_at DESC LIMIT ${limit}
            `;
          }
          return {
            total: rows.length,
            storage: "POSTGRESQL_DATALAKE",
            mappings: rows
          };
        } catch (dbErr) {
          console.warn("[MCP] Search DB failed, falling back to memory:", dbErr.message);
        }
      }

      // Memory filter
      const filtered = MEMORY_MAPPINGS.filter(m => {
        const matchesType = !typeFilter || m.identifier_type === typeFilter;
        const matchesQuery = !query || 
          m.raw_identifier.toLowerCase().includes(query) ||
          (m.product_name && m.product_name.toLowerCase().includes(query)) ||
          (m.brand && m.brand.toLowerCase().includes(query));
        return matchesType && matchesQuery;
      }).slice(0, limit);

      return {
        total: filtered.length,
        storage: "LOCAL_MEMORY_CACHE",
        mappings: filtered
      };
    }

    // -------------------------------------------------------------------------
    // 4. vision_parse_gs1_digital_link
    // -------------------------------------------------------------------------
    case "vision_parse_gs1_digital_link": {
      const url = args.url;
      if (!url) throw new Error("Missing 'url' argument");
      const parsed = parseGs1Uri(url);
      return parsed;
    }

    // -------------------------------------------------------------------------
    // 5. vision_inspect_dpp
    // -------------------------------------------------------------------------
    case "vision_inspect_dpp": {
      const targetUrl = args.dpp_url;
      if (!targetUrl) throw new Error("Missing 'dpp_url' argument");

      validateUrlForSsrf(targetUrl);

      const fetchUrl = targetUrl.includes('?') ? `${targetUrl}&format=JSON` : `${targetUrl}?format=JSON`;
      const response = await fetch(fetchUrl, {
        headers: {
          'Accept': 'application/json, text/plain, */*',
          'User-Agent': 'DPP-Vision-MCP/1.1.0 (+https://github.com/whattio/AI-vision-app)'
        },
        signal: AbortSignal.timeout(8000)
      });

      if (!response.ok) {
        throw new Error(`Upstream DPP returned HTTP ${response.status} ${response.statusText}`);
      }

      const text = await response.text();
      let payload;
      try {
        payload = JSON.parse(text);
      } catch {
        payload = { rawText: text.slice(0, 1000) };
      }

      return {
        targetUrl,
        status: response.status,
        passportData: payload
      };
    }

    // -------------------------------------------------------------------------
    // 6. vision_multimodal_analyze
    // -------------------------------------------------------------------------
    case "vision_multimodal_analyze": {
      const apiKey = args.api_key || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("No Gemini API key available. Provide 'api_key' in tool arguments or configure GEMINI_API_KEY in server environment.");
      }

      let base64Data = args.image_base64;
      let mimeType = "image/jpeg";

      if (!base64Data && args.image_url) {
        validateUrlForSsrf(args.image_url);
        const imgRes = await fetch(args.image_url, { signal: AbortSignal.timeout(8000) });
        if (!imgRes.ok) throw new Error(`Failed to fetch image from URL: HTTP ${imgRes.status}`);
        const arrayBuffer = await imgRes.arrayBuffer();
        base64Data = Buffer.from(arrayBuffer).toString('base64');
        mimeType = imgRes.headers.get('content-type') || 'image/jpeg';
      }

      if (!base64Data) {
        throw new Error("Missing image input. Provide either 'image_base64' or 'image_url'.");
      }

      const userPrompt = args.prompt || 
        "Analyze this product image for Digital Product Passport (DPP) carrier identification. Extract: 1) Brand/Manufacturer, 2) Model name/number, 3) Any visible serial numbers, barcodes, QR codes, or MAC addresses, 4) Physical casing form factor and key visual features. Output structured JSON.";

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          userPrompt,
          { inlineData: { data: base64Data, mimeType } }
        ]
      });

      return {
        analysis: response.text,
        model: 'gemini-2.5-flash'
      };
    }

    // -------------------------------------------------------------------------
    // 7. vision_get_stats
    // -------------------------------------------------------------------------
    case "vision_get_stats": {
      let stats = {
        service: "whatt.io AI Vision (My Product Passports)",
        license: "AGPL-3.0-only (Dual Commercial License available — see COMMERCIAL-LICENSE.md)",
        protocols: [
          "Zero-Vendor-Lockin Sovereign Resolution",
          "Universal GS1 Digital Link Parsing",
          "Decentralized Open Product Data Lake"
        ],
        databaseMode: sql ? "PostgreSQL / Neon Connected" : "Local Memory Cache",
        totalMappings: MEMORY_MAPPINGS.length,
        carrierBreakdown: {}
      };

      if (sql) {
        try {
          const counts = await sql`
            SELECT identifier_type, count(*)::int as count 
            FROM asset_mappings 
            GROUP BY identifier_type
          `;
          const total = await sql`SELECT count(*)::int as count FROM asset_mappings`;
          stats.totalMappings = total[0]?.count || 0;
          counts.forEach(c => {
            stats.carrierBreakdown[c.identifier_type] = c.count;
          });
        } catch (dbErr) {
          console.warn("[MCP] DB stats query failed:", dbErr.message);
        }
      } else {
        MEMORY_MAPPINGS.forEach(m => {
          stats.carrierBreakdown[m.identifier_type] = (stats.carrierBreakdown[m.identifier_type] || 0) + 1;
        });
      }

      return stats;
    }

    default:
      throw new Error(`Unknown MCP tool: ${name}`);
  }
}
