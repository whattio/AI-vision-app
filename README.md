# AI Vision Open App — Universal Physical Carrier Resolver (`whattio/AI-vision-app`)

> **You don't need a brand-new sticker on every product to unlock Digital Product Passports.**  
> Open-source 5-sensor physical carrier lens, Catalog-RAG multimodal AI vision engine, supervised transitive learning Data Lake, and native MCP server for resolving Digital Product Passports (DPPs) from data carriers that *already exist* on products.

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](./LICENSE)
[![Commercial License](https://img.shields.io/badge/Commercial_License-Available-gold.svg)](./COMMERCIAL-LICENSE.md)
[![MCP Ready](https://img.shields.io/badge/MCP-JSON--RPC_Ready-00c853.svg)](#model-context-protocol-mcp)
[![Read the White Paper](https://img.shields.io/badge/White_Paper-Read_Full_Architecture-00b8d4.svg)](./docs/WHITEPAPER.md)
[![Product Microsite](https://img.shields.io/badge/Product_Microsite-aivision.whattio.me-84cc16.svg)](https://aivision.whattio.me/)
[![Try Free Hosted](https://img.shields.io/badge/Try_Free_Web_App-whattio.app-7c4dff.svg)](https://whattio.app)
[![Executive Summary PDF](https://img.shields.io/badge/Executive_Summary-6--Page_PDF-0ea5e9.svg)](./docs/AI_Vision_App_Executive_Summary.pdf)
[![Research Paper](https://img.shields.io/badge/Research_Paper-WIO--WP--2026--001-10b981.svg)](https://research.whattio.me/papers/beyond-the-new-sticker-ai-vision-dpp)

![AI Vision Open App — 5 Physical Carriers, One Authoritative Digital Product Passport](./docs/images/hero-5-sensors.jpg)

> [!IMPORTANT]
> **Full Source-Code Reference Release (Developer & Self-Hoster Setup Required):**  
> This repository publishes the complete open-source codebase rather than a pre-configured consumer binary. To run the full AI Vision & learning pipeline yourself, you will:
> 1. **Rebuild the app from source** (`npm run build` or `docker compose up --build`)
> 2. **Provide your own AI Vision API key** (Google Gemini free key via `.env` or browser BYOK — or wire your own local VLM)
> 3. **Stand up your own PostgreSQL Data Lake** (`DATABASE_URL` + `npm run init-db` with `pg_trgm` fuzzy matching)
>
> *(QR, GS1 Digital Link, 1D barcode scanning, MCP resolution, and the bundled seed catalog still work out-of-the-box with zero external setup for quick evaluation. Want to try our free hosted web apps in your browser right now without building? Visit **[whattio.app](https://whattio.app)**.)*

---

## Why This Exists: Beyond the New Sticker

Billions of physical products already carry durable, machine-readable, and visually distinct identifiers: **1D retail EAN/UPC barcodes (GTIN)**, **Amazon ASIN / FNSKU logistics barcodes**, **industrial JSON & plain-text QR matrices**, **laser-etched chassis serial numbers & PCB MAC addresses**, and **distinctive physical product geometry**.

Meanwhile, adhesive DPP QR stickers fade, wash off, tear, or get discarded with the retail box years before a product reaches a repair technician or recycler.

**`whattio/AI-vision-app` does NOT replace official Digital Product Passports or official GS1/NFC tags.** Instead, it acts as a **zero-lock-in Universal Carrier Resolver**:

1. **Learn Once (Supervised Transitive Learning):** When any operator scans an authoritative DPP anchor (e.g., an official QR / GS1 Digital Link) alongside existing product carriers (EAN barcode, ASIN label, industrial QR, or a Visual AI photo), the app automatically links all co-observed carriers to that canonical DPP URL in the Data Lake and reinforces confidence on every corroborating scan.
2. **Resolve Forever (Even Without a DPP Sticker):** Years later, a consumer, repairer, or recycler can scan *only* the existing EAN barcode, OCR the laser-etched serial, or simply photograph the bare product—and Catalog-RAG multimodal AI + PostgreSQL `pg_trgm` fuzzy matching resolves straight back to the manufacturer's authoritative DPP on **any platform**.

> **Read the full architectural & regulatory thesis:** **[Technical White Paper — *Beyond the New Sticker* (`docs/WHITEPAPER.md`)](./docs/WHITEPAPER.md)**

### Why whatt.io Made This 100% Free & Open Source

At **whatt.io**, we are releasing the AI Vision Open App publicly and completely free of charge to accelerate real-world Digital Product Passport (DPP) adoption across brands, manufacturers, repairers, and recyclers—and to close what we believe is a critical oversight in how the industry currently approaches physical-to-digital product identity.

Relying on a single newly printed tag to maintain the bond between a physical product and its lifecycle data for 10–20 years is fragile. Products deserve **multiple resilient paths** to their passport data. By letting existing retail barcodes (EAN/GTIN), logistics codes (ASIN), industrial QR matrices, laser-etched serials, and visual AI work **alongside—never instead of—official QR codes and NFC tags**, we make onboarding faster for manufacturers and give consumers, repairers, and recyclers far higher confidence that a product's DPP can always be found.

Just as importantly, both the **EU Ecodesign for Sustainable Products Regulation (ESPR, Regulation (EU) 2024/1781, Article 10)** and the **European harmonized DPP standards (CEN-CLC/JTC 24 — EN 18219:2026 & EN 18220:2026)** establish that Digital Product Passport identifiers and data carriers must rely on open, interoperable standards—accessible free of charge and **without vendor lock-in**. Designed as a complementary discovery layer alongside compliant QR codes and NFC tags, **whatt.io** is releasing the full source code, self-hostable Data Lake schema, and Model Context Protocol (MCP) server free to inspect, fork, and self-host under **GNU AGPLv3**—built on open, vendor-neutral mapping formats so resolving a physical product to its passport never has to sit behind a proprietary tollbooth.

```text
  [ LEARN ONCE: Anchor + Legacy Carriers ]       [ RESOLVE FOREVER: Zero QR Needed ]
  Official DPP QR ──┐                            Bare Product Photo / EAN / Serial
  Existing EAN-13 ──┼─► Supervised Transitive ─► 4-Pillar Data Lake (pg_trgm / JSON)
  Amazon ASIN     ──┤   Linker (POST /mappings)                  │
  Visual AI Photo ──┘                                            ▼
                                                 Authoritative Manufacturer DPP
                                                   (Any ESPR-Compliant Host)
```

---

## Three Ways to Use AI Vision

| Mode | Availability | Best For |
| :--- | :--- | :--- |
| **Free Web App (Hosted)** | [whattio.app](https://whattio.app) | Instant browser tryout on smartphone or desktop with zero installation. |
| **Free Self-Hosted (Source / Docker)** | Rebuild from source or `docker compose up --build` | Brands, factories, recyclers, air-gapped corporate servers, and edge hardware (`x86_64`, `ARM64`, Ventuno Q) running their own AI key and Data Lake. |
| **Open Source Code (GitHub)** | This repository (**GNU AGPLv3**) | Auditing, forking, extending, training private Data Lakes, and integrating via native `/api/mcp` tools. |

> Need proprietary OEM/SaaS embedding, white-labeling, continuously updated EU regulatory feeds, 15-year ESPR passport hosting, or multi-agent orchestration? See [Commercial Licensing](./COMMERCIAL-LICENSE.md) or [Asgaard Agentic OS](https://asgaard.whattio.me).

---

## The 5-Sensor Physical Carrier Suite

| Sensor | Physical Data Carrier | Works Offline? | Resolution Mechanism |
| :--- | :--- | :---: | :--- |
| **1. Dual-QR & Smart Matrix** | Official DPP URLs, **GS1 Digital Links** (`01`/`8013`/`21`/`10`), & industrial non-URL JSON/delimited QR labels (`MAC`, `ArtNr`, `SKU`) | ✅ 100% | Local `html5-qrcode` + offline GS1 & 4-pass Smart-QR heuristics |
| **2. Industrial Serial OCR** | Laser-etched metal chassis serials & silk-screened PCB MAC addresses | BYOK AI | Multimodal OCR with `0` vs. `O` industrial disambiguation → Unit DPP Twin (`/SN/...`) |
| **3. Multimodal AI Vision** | Zero-label bare product photography (shape, silhouette, surface features, printed ArtNo) | BYOK AI | **Catalog-RAG** prompt injection (`GET /api/catalog`) + `pg_trgm` fuzzy Data Lake matching + human confirmation |
| **4. 1D Retail Barcodes (GTIN)** | Pre-existing `EAN-13`, `EAN-8`, `UPC-A`, `UPC-E` retail packaging barcodes | ✅ 100% | Local 1D scan → exact Data Lake resolution (+ public UPC metadata fallback) |
| **5. Warehouse Logistics (ASIN)** | Amazon `ASIN` / `FNSKU` (`CODE_128`) fulfillment labels | ✅ 100% | Local Code 128 scan → exact Data Lake resolution |

| Zero-Label Visual AI (Catalog-RAG) | Laser-Etched Serial & PCB MAC OCR |
| :---: | :---: |
| ![Multimodal Visual AI 3D Shape Recognition](./docs/images/visual-ai-scan.jpg) | ![Macro Industrial Serial & PCB MAC OCR](./docs/images/macro-ocr.jpg) |
| *When every sticker is gone, photograph the bare product to match against Data Lake models.* | *Read permanent laser-etched chassis serials & PCB MACs to resolve Unit-Level DPP twins.* |

### Two Paths to One Passport: Born Digital & Looking Back in History

Circularity requires covering **both** brand-new hardware and the billions of existing products already in homes, warehouses, repair shops, and recycling centers:

- **Path A — Born Digital (`whatt.io Core`, Greenfield):** Products manufactured with Digital Product Passports from Day 1 receive canonical **GS1 Digital Link** identifiers (`EN 18219:2026` / `EN 18220:2026`), structured **CIRPASS-2** payloads, and optional cryptographic NFC/URL carrier binding under **granted patent US 11,989,613 B1**.
- **Path B — Looking Back in History (`whatt.io AI Vision`, Brownfield):** Legacy products without a DPP QR code are captured using the **5-Sensor Physical Carrier Lens** (QR, EAN/GTIN, ASIN, Engraved Serial OCR, and Visual AI Shape Recognition), resolved via the **Open Federated Data Lake**, and linked directly to authoritative Digital Product Passports.
- **Open Standards Interoperability (`ISO 20435:2026` & `CIRPASS-2`):** When a recycler or ecosystem needs label-free recovery years after stickers wear off, AI Vision's visual reader outputs align cleanly with **ISO 20435:2026 Clause 6.4** (`physicalAssetIdentifiers`) — deriving a `SHA-256` **Deterministic ID (DID)** and 12-character Base58 **Universal Serial Number (USN)** from engraved Manufacturer + Model + Serial identifiers, alongside open vs. encrypted data separation and binary Merkle integrity verification.

> **Explore the interactive AI Vision microsite** (with live WebCrypto Deterministic ID, real `AES-256-GCM` encryption, and binary Merkle tree demos): visit **[aivision.whattio.me](https://aivision.whattio.me/)** (or inspect the ecosystem at **[discover.whattio.com](https://discover.whattio.com/)**).

### Open Federated Data Lake (Zero Vendor Lock-In)

![Open Federated Carrier-to-DPP Data Lake Architecture](./docs/images/open-datalake.jpg)

---

## Build From Source, Add Your AI Key & Set Up the Data Lake

This repository ships the **complete frontend, backend, database initializer, and MCP server source code** so you can rebuild it yourself, plug in your own AI API key, and operate your own Carrier-to-DPP Data Lake.

> **Complete step-by-step instructions:** **[Build, AI API Key & Data Lake Setup Guide (`docs/SETUP_AND_DATALAKE_GUIDE.md`)](./docs/SETUP_AND_DATALAKE_GUIDE.md)**

### 1. Rebuild & Run Locally (Zero Dependencies)

```bash
git clone https://github.com/whattio/AI-vision-app.git
cd AI-vision-app
cp .env.example .env
npm install
npm run build
npm start
```

Or build and boot in one command with Docker:

```bash
cp .env.example .env
docker compose up --build
```

Open `http://localhost:8080`. Sensors 1, 4, and 5 plus the bundled open community catalog (`data/open_carrier_mappings.json`) work immediately out of the box with zero external services.

### 2. Add Your AI API Key (Visual AI & Serial OCR)

Get a free Google Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey), then choose either mode:
- **Server-side (`.env`):** Set `GEMINI_API_KEY=your_key_here` in `.env` and restart.
- **Browser-only BYOK:** Leave `GEMINI_API_KEY` empty—users paste their own key directly in the app UI (stored only in browser `localStorage`, sent transiently via `x-gemini-api-key`, never logged on the server).

### 3. Set Up Your Persistent PostgreSQL Data Lake

To persist learned carrier mappings across devices, reinforce confidence scores automatically, and enable `pg_trgm` fuzzy matching for Visual AI:

1. Create a free PostgreSQL database on [Neon](https://neon.tech) (or your own PostgreSQL instance with `pg_trgm` — see [Setup Guide](./docs/SETUP_AND_DATALAKE_GUIDE.md#step-3-set-up-your-carrier-to-dpp-data-lake)).
2. Add your connection string to `.env`:
   ```dotenv
   DATABASE_URL=postgresql://user:password@host/neondb?sslmode=require
   ```
3. Initialize the `pg_trgm` extension, `asset_mappings` schema, GIN trigram indexes, and seed carriers:
   ```bash
   npm run init-db
   ```
4. Restart the app and verify `GET http://localhost:8080/api/health` reports `"mode": "postgresql"`.

### Optional Environment Variables

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `PORT` | `8080` | HTTP server port for UI, REST API, and `/api/mcp`. |
| `GEMINI_API_KEY` | *(empty)* | Optional server-side Google Gemini API key for Vision AI & OCR (falls back to browser BYOK if omitted). |
| `DATABASE_URL` | *(empty)* | Optional PostgreSQL / Neon connection URL for persistent Data Lake & `pg_trgm` fuzzy vision resolution. |
| `ENABLE_WHATTIO_CORE_PROXY` | `false` | Strict air-gap default. Set to `true` only to opt in to external `whatt.io` Core / Explorer / Aegis proxy routes. |

---

## Model Context Protocol (MCP)

`AI Vision` exposes a full MCP server over Streamable HTTP JSON-RPC (`protocolVersion: 2025-11-05`) and local `stdio` (`npm run mcp`):

```text
POST http://localhost:8080/api/mcp
```

> Full schemas and Claude / Cursor / Antigravity configs: **[docs/MCP_SPECIFICATION.md](./docs/MCP_SPECIFICATION.md)**

### Exposed Tools (7 Native Tools)

| Tool Name | Purpose |
| :--- | :--- |
| `vision_resolve_carrier` | Resolves any physical identifier (QR, GS1 Digital Link, Serial, MAC, GTIN, ASIN) to its matching DPP URL. |
| `vision_register_mapping` | Persists a verified mapping between a physical carrier and a manufacturer DPP URL in the Data Lake. |
| `vision_search_mappings` | Searches the Data Lake / Open Catalog for existing carrier-to-DPP mappings. |
| `vision_parse_gs1_digital_link` | Deconstructs GS1 Digital Link URIs into Application Identifiers and qualifiers offline. |
| `vision_inspect_dpp` | Fetches and inspects structured Digital Product Passport JSON via the SSRF-protected proxy. |
| `vision_multimodal_analyze` | Runs multimodal AI vision inference to extract laser markings, serials, MACs, and product geometry. |
| `vision_get_stats` | Reports system operational metrics, carrier counts, and active Data Lake storage mode. |

---

## Executive Summary & Scientific Whitepaper

| Document | Audience | Access |
| :--- | :--- | :--- |
| **6-Page A4 Executive Summary (PDF)** | C-Suite, VP Operations, Logistics & Press | [**Download `AI_Vision_App_Executive_Summary.pdf`**](./docs/AI_Vision_App_Executive_Summary.pdf) |
| **Scientific Whitepaper (`WIO-WP-2026-001`)** | Vision/AI Engineers, PLM Architects & Standards Bodies | [**Read on `research.whattio.me`**](https://research.whattio.me/papers/beyond-the-new-sticker-ai-vision-dpp) · [`docs/WHITEPAPER.md`](./docs/WHITEPAPER.md) |

---

## Standalone (Free) vs. Asgaard Agentic OS

> **Asgaard is the Sovereign Agentic OS & MCP Fabric that turns any open-source app into an agent-driven, DPP-connected workspace citizen—running on hardware you own.** Built by **whatt.io** with a core focus on **Digital Product Passports (DPP)** and **Product Content Management (PCM)**, it unifies EU ESPR compliance, structured product content, and autonomous multi-agent workflows across your own infrastructure.

| Capability | Standalone (This Repo — Free AGPLv3) | Inside **Asgaard Agentic OS** (Commercial) |
| :--- | :---: | :---: |
| Full Source Code, Web UI & Local Docker Build | ✅ | ✅ |
| 5-Sensor Suite, Supervised Learning & Self-Hosted Data Lake | ✅ | ✅ |
| Native `/api/mcp` Tool Server (7 Tools) | ✅ | ✅ |
| Heimdal & 19-Bot Council Orchestration | — | ✅ |
| Live Automated EU Regulatory Feed Sync | — | ✅ (whatt.io Core SaaS) |
| 15-Year EN 18219–18223 DPP Registry & GS1 Resolver | — | ✅ (whatt.io Core SaaS) |
| Sovereign Enclave (Local RTX / Ventuno Q NPU / Spark Fleet) | — | ✅ |

Learn more at **[asgaard.whattio.me](https://asgaard.whattio.me)** · Try free hosted apps at **[whattio.app](https://whattio.app)**.

---

## Documentation & Architecture Index

- **[aivision.whattio.me](https://aivision.whattio.me/)** — Live interactive **whatt.io AI Vision** product microsite (*Looking Back in History*), featuring motion showcase videos, architecture diagrams, and a live WebCrypto standards lab.
- **[docs/WHITEPAPER.md](./docs/WHITEPAPER.md)** — Flagship technical white paper: *Beyond the New Sticker — Resolving Digital Product Passports from Existing Physical Data Carriers*.
- **[docs/SETUP_AND_DATALAKE_GUIDE.md](./docs/SETUP_AND_DATALAKE_GUIDE.md)** — Complete walkthrough to rebuild from source, add your AI API key (server or BYOK), and deploy your own PostgreSQL / Neon Data Lake.
- **[docs/OPEN_SOURCE_DATALAKE_STRATEGY.md](./docs/OPEN_SOURCE_DATALAKE_STRATEGY.md)** — The 4-pillar decentralized carrier mapping architecture.
- **[docs/MCP_SPECIFICATION.md](./docs/MCP_SPECIFICATION.md)** — Complete JSON-RPC 2.0 & `stdio` MCP tool specifications and AI client integration guides.
- **[asgaard.app.json](./asgaard.app.json)** — Asgaard OS v1.0 application manifest.

---

## License & Contributing

- **Open Source:** [GNU AGPLv3](./LICENSE)
- **Commercial / OEM / SaaS License:** [COMMERCIAL-LICENSE.md](./COMMERCIAL-LICENSE.md)
- **Third-Party Notices:** [NOTICE](./NOTICE)
- **Security Policy:** [SECURITY.md](./SECURITY.md)
- **Contributing:** Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.
