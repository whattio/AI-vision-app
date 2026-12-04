/**
 * whatt.io AI Vision (My Product Passports) — Model Context Protocol (MCP) Tool Definitions
 * https://github.com/whattio/AI-vision-app
 *
 * Standardized tool schemas under Model Context Protocol (MCP) specifications.
 * Copyright (c) 2026 Asgaard Technology / whatt.io (created by Stefan Larsson)
 * License: GNU AGPLv3 + Dual Commercial License (see LICENSE and COMMERCIAL-LICENSE.md)
 */

export const VISION_MCP_TOOLS = [
  {
    name: "vision_resolve_carrier",
    description: "Resolve any physical product data carrier (QR Code URL, GS1 Digital Link, Serial Number, MAC address, GTIN/EAN barcode, Amazon ASIN, or AI visual inference) to its authoritative Digital Product Passport (DPP) URL, product name, brand, confidence score, and source.",
    inputSchema: {
      type: "object",
      properties: {
        identifier: {
          type: "string",
          description: "The raw physical data carrier value to resolve (e.g. '0886111306385', 'X0029D2DA9', 'SN-9481-AK', '00:1A:2B:3C:4D:5E', or a full QR / GS1 URL)."
        },
        type: {
          type: "string",
          description: "Optional carrier type hint. If omitted, automatic detection is performed.",
          enum: ["AUTO", "QR", "GS1_DIGITAL_LINK", "SERIAL", "MAC", "GTIN", "ASIN", "AI_INFERENCE"]
        }
      },
      required: ["identifier"]
    }
  },
  {
    name: "vision_register_mapping",
    description: "Register a persistent mapping in the Vision Data Lake linking an existing physical data carrier (Serial, MAC, GTIN, ASIN, QR) to an open Digital Product Passport (DPP) target URL.",
    inputSchema: {
      type: "object",
      properties: {
        raw_identifier: {
          type: "string",
          description: "The physical identifier value (e.g. serial number, MAC address, barcode string)."
        },
        identifier_type: {
          type: "string",
          description: "The classification of the physical carrier.",
          enum: ["QR", "SERIAL", "MAC", "GTIN", "ASIN", "AI_INFERENCE"]
        },
        target_dpp_url: {
          type: "string",
          description: "The target Digital Product Passport URL (e.g. 'https://whatt.io/p/reolink-rlc-810a' or 'https://dpp.brand.com/passport/123')."
        },
        product_name: {
          type: "string",
          description: "Human-readable name of the product (e.g. 'Reolink RLC-810A 4K PoE Camera')."
        },
        brand: {
          type: "string",
          description: "Manufacturer or brand name (e.g. 'Reolink', 'Siemens', 'Apple')."
        },
        confidence_score: {
          type: "number",
          description: "Confidence rating of the mapping between 0.0 and 1.0 (default: 0.85).",
          minimum: 0,
          maximum: 1
        },
        source: {
          type: "string",
          description: "Origin of this mapping (e.g. 'AI_AGENT_CEN', 'MANUFACTURER_ERP', 'USER_SUPERVISED')."
        }
      },
      required: ["raw_identifier", "identifier_type", "target_dpp_url"]
    }
  },
  {
    name: "vision_search_mappings",
    description: "Search the Vision Data Lake for existing carrier-to-DPP mappings by keyword, product name, brand, or carrier type.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search keyword matching raw identifier, product name, or brand."
        },
        type: {
          type: "string",
          description: "Filter by identifier type.",
          enum: ["ALL", "QR", "SERIAL", "MAC", "GTIN", "ASIN", "AI_INFERENCE"]
        },
        limit: {
          type: "number",
          description: "Maximum number of records to return (default: 20, max: 100)."
        }
      }
    }
  },
  {
    name: "vision_parse_gs1_digital_link",
    description: "Deconstruct and parse any GS1 Digital Link URI. Extracts primary Application Identifiers (01 GTIN, 8013 CPID) and key qualifiers (21 Serial, 10 Batch/Lot, 22 Variant) without vendor lock-in.",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Full GS1 Digital Link URI (e.g. 'https://id.whatt.io/01/0886111306385/21/SER99482/10/BATCH4')."
        }
      },
      required: ["url"]
    }
  },
  {
    name: "vision_inspect_dpp",
    description: "Safely query and fetch the structured JSON Digital Product Passport (DPP) payload from any manufacturer target URL via the SSRF-protected proxy. Returns product specifications, circularity, carbon footprint, materials, and compliance data.",
    inputSchema: {
      type: "object",
      properties: {
        dpp_url: {
          type: "string",
          description: "Target DPP URL to inspect (e.g. 'https://whatt.io/p/reolink-rlc-810a' or any manufacturer domain)."
        }
      },
      required: ["dpp_url"]
    }
  },
  {
    name: "vision_multimodal_analyze",
    description: "Execute multimodal AI vision inference on an image (base64 data or accessible HTTP URL) using Google Gemini to extract laser-engraved serial numbers, printed MAC addresses, barcodes, brand name, and casing geometry.",
    inputSchema: {
      type: "object",
      properties: {
        image_base64: {
          type: "string",
          description: "Base64-encoded image string (JPEG or PNG). Optional if image_url is provided."
        },
        image_url: {
          type: "string",
          description: "Public HTTP/HTTPS URL of the product image to inspect. Optional if image_base64 is provided."
        },
        prompt: {
          type: "string",
          description: "Specific visual inspection prompt. Defaults to extracting model, brand, serial, MAC, and physical markings."
        },
        api_key: {
          type: "string",
          description: "Optional Google Gemini API key (BYOK). If omitted, the server's configured key is used."
        }
      }
    }
  },
  {
    name: "vision_get_stats",
    description: "Retrieve global operational telemetry from the Vision Data Lake: total registered carrier mappings, breakdown by sensor type, database connection mode, and supported standards.",
    inputSchema: {
      type: "object",
      properties: {}
    }
  }
];
