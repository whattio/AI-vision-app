# My Product Passports — Model Context Protocol (MCP) Specification

[![MCP Compatible](https://img.shields.io/badge/MCP-Model%20Context%20Protocol-8A2BE2.svg)](https://modelcontextprotocol.io)
[![Standard](https://img.shields.io/badge/Standard-JSON--RPC%202.0-blue.svg)](https://www.jsonrpc.org)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](../LICENSE)
[![Commercial License](https://img.shields.io/badge/Commercial_License-Available-gold.svg)](../COMMERCIAL-LICENSE.md)
[![Endpoint](https://img.shields.io/badge/Live_Conduit-my.product--passports.eu%2Fapi%2Fmcp-cyan.svg)](https://my.product-passports.eu/api/mcp)

Author: **Asgaard Technology / [whatt.io](https://whatt.io)** (created by Stefan Larsson)  
License: **GNU AGPLv3 + Dual Commercial License** (see [`LICENSE`](../LICENSE) and [`COMMERCIAL-LICENSE.md`](../COMMERCIAL-LICENSE.md))

The **My Product Passports MCP Server** enables autonomous AI agents (such as Antigravity, Claude, Cursor, TRON, LA-W2, and industrial robotic subagents) to programmatically resolve physical data carriers (barcodes, serial etchings, MAC addresses, GS1 Digital Links) to open **Digital Product Passports (DPP)** without proprietary walled gardens or vendor lock-in under EU ESPR.

---

## 🏗️ Architecture & Protocols

The Vision MCP Server operates in **two concurrent modes**:

```
                       ┌──────────────────────────────────────────────┐
                       │           Autonomous AI Agents               │
                       │   (Claude, Cursor, Antigravity, TRON)        │
                       └──────────────┬───────────────────────────────┘
                                      │
            ┌─────────────────────────┴─────────────────────────┐
            │                                                   │
  [Mode 1: Local Stdio]                               [Mode 2: HTTP Conduit]
    node mcp/index.js                                   POST /api/mcp
            │                                                   │
            ▼                                                   ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                       Vision Open Source MCP Engine                             │
│                              (mcp/handler.js)                                   │
├───────────────────────────────────┬─────────────────────────────────────────────┤
│ 1. vision_resolve_carrier         │ 5. vision_inspect_dpp (SSRF Proxy)          │
│ 2. vision_register_mapping        │ 6. vision_multimodal_analyze (Gemini AI)    │
│ 3. vision_search_mappings         │ 7. vision_get_stats                         │
│ 4. vision_parse_gs1_digital_link  │                                             │
└─────────────────┬─────────────────┴───────────────────────────┬─────────────────┘
                  │                                             │
                  ▼                                             ▼
        [PostgreSQL / Neon]                          [Any Manufacturer DPP]
         (Data Lake DB)                             (ESPR JSON-LD Passports)
```

1. **Local Stdio Mode (`mcp/index.js`)**: Direct process communication via standard input/output (`stdio`) using `@modelcontextprotocol/sdk`. Ideal for local IDEs, CLI tools, and containerized agents.
2. **HTTP Conduit Mode (`POST /api/mcp`)**: Stateless JSON-RPC 2.0 endpoint supporting `initialize`, `notifications/initialized`, `ping`, `tools/list`, and `tools/call`, accessible locally at `http://localhost:8080/api/mcp` or hosted at `https://my.product-passports.eu/api/mcp`. Enables remote subagents to query the toolsuite without local Node.js dependencies.

---

## 🛠️ Complete Tool Index (7 Native Tools)

| Tool Name | Input Parameters | Output | Description |
|---|---|---|---|
| `vision_resolve_carrier` | `identifier` (str, req), `type` (str, opt) | `{ resolved, dataCarrier, dpp, gs1Metadata }` | Resolves any physical carrier (QR, Serial, MAC, GTIN, ASIN) to its matching DPP. |
| `vision_register_mapping` | `raw_identifier`, `identifier_type`, `target_dpp_url`, `product_name`, `brand`, `confidence_score` | `{ success, storage, record }` | Stores a verified mapping between a physical carrier and a manufacturer DPP URL. |
| `vision_search_mappings` | `query` (str, opt), `type` (str, opt), `limit` (num, opt) | `{ total, storage, mappings: [] }` | Searches the Data Lake for existing carrier-to-DPP mappings. |
| `vision_parse_gs1_digital_link` | `url` (str, req) | `{ isValidGs1DigitalLink, domain, primaryKey, attributes, openProtocolDetails }` | Deconstructs GS1 Digital Link URIs into primary AIs and qualifiers without vendor lock-in. |
| `vision_inspect_dpp` | `dpp_url` (str, req) | `{ targetUrl, status, passportData }` | Safely fetches and parses the Digital Product Passport JSON from any brand domain. |
| `vision_multimodal_analyze` | `image_base64` or `image_url`, `prompt`, `api_key` | `{ analysis, model }` | Runs Gemini AI vision to detect laser markings, serials, or product form factor. |
| `vision_get_stats` | *(None)* | `{ service, license, standards, totalMappings, carrierBreakdown }` | Returns live system metrics, carrier counts, and standards compliance metadata. |

---

## 📖 Tool Specifications & Examples

### 1. `vision_resolve_carrier`
Resolves a raw identifier or scanned URI to an open DPP target.

**Input Arguments**:
```json
{
  "identifier": "0886111306385",
  "type": "GTIN"
}
```

**Response**:
```json
{
  "resolved": true,
  "dataCarrier": {
    "raw_identifier": "0886111306385",
    "detected_type": "GTIN"
  },
  "dpp": {
    "target_dpp_url": "https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802",
    "product_name": "Reolink RLC-810A 4K PoE Camera",
    "brand": "Reolink",
    "confidence_score": 1.0,
    "source": "SEED_CATALOG"
  }
}
```

---

### 2. `vision_register_mapping`
Persists a new carrier-to-DPP link in the Data Lake.

**Input Arguments**:
```json
{
  "raw_identifier": "SN-X892-2026",
  "identifier_type": "SERIAL",
  "target_dpp_url": "https://dpp.manufacturer.com/passports/pump-44",
  "product_name": "Industrial Hydraulic Pump V4",
  "brand": "HydraTech",
  "confidence_score": 0.95,
  "source": "FACTORY_LASER_ENGRAVER_AGENT"
}
```

**Response**:
```json
{
  "success": true,
  "storage": "POSTGRESQL_DATALAKE",
  "record": {
    "id": "e45a2784-9db2-4e92-9114-ffae91238910",
    "raw_identifier": "SN-X892-2026",
    "identifier_type": "SERIAL",
    "target_dpp_url": "https://dpp.manufacturer.com/passports/pump-44",
    "product_name": "Industrial Hydraulic Pump V4",
    "brand": "HydraTech",
    "confidence_score": 0.95,
    "source": "FACTORY_LASER_ENGRAVER_AGENT"
  }
}
```

---

### 3. `vision_parse_gs1_digital_link`
Deconstructs and validates a GS1 Digital Link URI without proprietary dependencies.

**Input Arguments**:
```json
{
  "url": "https://id.brand.eu/01/07350000000000/21/SER99482/10/BATCH4"
}
```

**Response**:
```json
{
  "isValidGs1DigitalLink": true,
  "domain": "https://id.brand.eu",
  "primaryKey": {
    "ai": "01",
    "label": "gtin",
    "name": "Global Trade Item Number (GTIN)",
    "value": "07350000000000",
    "isPrimaryKey": true
  },
  "attributes": [
    {
      "ai": "01",
      "label": "gtin",
      "name": "Global Trade Item Number (GTIN)",
      "value": "07350000000000",
      "isPrimaryKey": true
    },
    {
      "ai": "21",
      "label": "ser",
      "name": "Serial Number",
      "value": "SER99482",
      "isPrimaryKey": false
    },
    {
      "ai": "10",
      "label": "lot",
      "name": "Batch/Lot Number",
      "value": "BATCH4",
      "isPrimaryKey": false
    }
  ],
  "openProtocolDetails": {
    "isUniversalLink": true,
    "detectedProtocol": "GS1 Digital Link URI"
  }
}
```

---

### 4. `vision_inspect_dpp`
Fetches and inspects the structured JSON payload from an upstream manufacturer DPP via the built-in SSRF-protected proxy.

**Input Arguments**:
```json
{
  "dpp_url": "https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802"
}
```

**Response**:
```json
{
  "targetUrl": "https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802",
  "status": 200,
  "passportData": {
    "id": 2802,
    "name": "Reolink RLC-810A 4K 8MP PoE Security Camera",
    "brand": "Reolink",
    "category": "Electronics & Surveillance",
    "materials": [
      { "name": "Cast Aluminum Alloy", "percentage": 78 },
      { "name": "Polycarbonate Lens", "percentage": 14 }
    ],
    "carbonFootprintKgCO2e": 14.8
  }
}
```

---

### 5. `vision_multimodal_analyze`
Uses Gemini AI Vision to inspect physical product photography and extract laser-engraved serials, PCB MAC addresses, or model contour shapes.

**Input Arguments**:
```json
{
  "image_url": "https://example.com/chassis_plate.jpg",
  "prompt": "Extract the laser engraved serial number and model designation from the metal plate."
}
```

---

## ⚙️ AI Client Integration Guides

### Option 1: Claude Desktop
Add this to your Claude Desktop configuration (`~/Library/Application Support/Claude/claude_desktop_config.json` on macOS or `%APPDATA%\Claude\claude_desktop_config.json` on Windows):

```json
{
  "mcpServers": {
    "whattio-ai-vision": {
      "command": "node",
      "args": ["/absolute/path/to/AI-vision-app/mcp/index.js"],
      "env": {
        "GEMINI_API_KEY": "YOUR_GEMINI_API_KEY"
      }
    }
  }
}
```

---

### Option 2: Cursor IDE
Add to `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "whattio-ai-vision": {
      "command": "node",
      "args": ["/absolute/path/to/AI-vision-app/mcp/index.js"]
    }
  }
}
```

---

### Option 3: Antigravity / Gemini IDE
Add to `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "vision-database": {
      "command": "node",
      "args": ["/absolute/path/to/AI-vision-app/mcp/index.js"],
      "description": "whatt.io AI Vision Physical Carrier-to-DPP Bridge — tools: carrier resolution, mapping registration, GS1 Digital Link parsing, multimodal AI vision, and DPP inspection"
    }
  }
}
```

---

### Option 4: Direct HTTP JSON-RPC 2.0 (cURL / Remote Agents)
Any external agent or bash script can query the server directly over HTTP:

#### 1. List Available Tools
```bash
curl -X POST https://my.product-passports.eu/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/list"
  }'
```

#### 2. Execute `vision_resolve_carrier`
```bash
curl -X POST https://my.product-passports.eu/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "vision_resolve_carrier",
      "arguments": {
        "identifier": "0886111306385",
        "type": "GTIN"
      }
    }
  }'
```

---

## 📜 Statutory Alignment

Vision MCP tools adhere to:
- **EU ESPR (Regulation 2024/1781)**: Elimination of proprietary vendor lock-in for data carrier resolution.
- **Zero Vendor Lock-in**: Elimination of proprietary walled gardens and single-vendor reader mandates.
- **Decentralized Open Architecture**: Sovereign product passport discovery, local wallets, and open API gateways.
