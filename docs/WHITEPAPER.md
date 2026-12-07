# Beyond the New Sticker: Resolving Digital Product Passports from Existing Physical Data Carriers

### Multi-Sensor Fusion, Supervised Transitive Learning, and Federated Data Lakes for Zero-Lock-In Circular Economy Identification

| Document Field | Value |
| :--- | :--- |
| **Author** | Stefan Larsson — Founder & Chief Architect, **whatt.io / Asgaard Technology** |
| **Reference Implementation** | **`whattio/AI-vision-app`** (*My Product Passports — Sovereign Carrier Lens*, v1.1.0) |
| **Free Hosted Apps** | [whattio.app](https://whattio.app) |
| **License** | **GNU AGPLv3** + Dual Commercial License ([LICENSE](../LICENSE) · [COMMERCIAL-LICENSE.md](../COMMERCIAL-LICENSE.md)) |
| **Regulatory Context** | Regulation (EU) 2024/1781 (ESPR), CEN-CLC/JTC 24 (EN 18219:2026 & EN 18220:2026), ISO 20435:2026, CIRPASS-2, GS1 Digital Link |

![Beyond the New Sticker — Multi-Carrier DPP Resolution](./images/hero-5-sensors.jpg)

---

## Executive Summary

Europe's **Ecodesign for Sustainable Products Regulation (ESPR — Regulation (EU) 2024/1781)** mandates that physical products placed on the European market carry a **Digital Product Passport (DPP)** accessible via a machine-readable data carrier for the full economic lifetime of the product—frequently 10 to 20 years.

Most first-generation DPP implementations make a fragile assumption: **that every product will receive a brand-new, dedicated QR code or NFC tag, and that this tag will survive intact until end-of-life disassembly.**

In the physical world, that assumption fails across two massive dimensions:

1. **The Brownfield Reality (Billions of Existing Products & Production Lines):** Global supply chains *already* print, etch, mold, and affix billions of physical identifiers onto products and packaging every day—**EAN-13 / UPC-A retail barcodes (GTIN)**, **Amazon ASIN / FNSKU Code 128 warehouse labels**, **industrial plain-text and JSON QR matrices**, **laser-etched chassis serial numbers**, and **PCB MAC addresses**. Asking manufacturers to immediately re-tool every production line for redundant stickers creates unnecessary friction, cost, and material waste.
2. **The 15-Year Lifecycle Degradation Gap:** Even when a dedicated DPP QR sticker or NFC inlay is applied at the factory, adhesive labels tear, fade under UV exposure, wash off textiles, or get discarded with the retail box on day one. NFC inlays fail under heat, mechanical stress, or metallic shielding. By the time a product reaches an independent repair shop, secondary resale market, or municipal recycling plant seven years later, the "official" sticker is often gone—yet the product's **physical geometry**, **laser-etched serial**, or **pre-existing retail barcode** remains intact.

**`whattio/AI-vision-app` introduces a fundamentally more resilient paradigm: Universal Physical Carrier Resolution powered by Multi-Sensor Fusion and Supervised Transitive Learning.**

Rather than replacing official Digital Product Passports or competing with GS1 Digital Links, this open-source engine treats **every pre-existing physical cue on a product—barcodes, legacy QR codes, warehouse labels, laser engravings, and raw visual appearance—as a learnable pointer to the manufacturer's authoritative DPP on *any* platform.**

By combining a **5-sensor browser capture suite**, **Catalog-RAG multimodal AI vision**, **supervised transitive carrier linking**, a **4-pillar federated Data Lake**, and **7 native Model Context Protocol (MCP) tools**, `whattio/AI-vision-app` demonstrates that the circular economy does not have to wait for a new sticker on every object to begin resolving Digital Product Passports today.

---

## 1. The Thesis: Existing Physical Carriers as First-Class DPP Resolvers

### 1.1 Not a Replacement for DPPs — A Resilient Discovery Fabric

A critical architectural principle underpins `whattio/AI-vision-app`:

> **This system does NOT replace Digital Product Passports, nor does it replace official GS1 Digital Link QR codes or NFC carriers.** The authoritative passport—containing verified Bill of Materials (BOM), carbon footprint (LCA), Substances of Concern (SoC), repair manuals, and end-of-life instructions—remains hosted on the manufacturer's or delegated DPP provider's servers.

Instead, `whattio/AI-vision-app` establishes an **open, non-proprietary resolution layer** between *what is physically observable on an object* and *where its authoritative DPP lives on the web*:

```text
  ┌─────────────────────────────────────────────────────────────────────────┐
  │                 OBSERVABLE PHYSICAL REALITY (ON PRODUCT)                │
  ├──────────────┬──────────────┬──────────────┬──────────────┬─────────────┤
  │  Existing    │  Warehouse   │  Legacy /    │  Laser-Etch  │  Zero-Label │
  │  1D Retail   │  Logistics   │  Industrial  │  Chassis     │  Physical   │
  │  EAN / UPC   │  ASIN / Code │  QR / JSON   │  Serial /    │  Geometry & │
  │  (GTIN)      │  128 (FNSKU) │  Matrices    │  PCB MAC     │  Visual AI  │
  └──────┬───────┴──────┬───────┴──────┬───────┴──────┬───────┴──────┬──────┘
         │              │              │              │              │
         └──────────────┴──────────────┼──────────────┴──────────────┘
                                       ▼
         ┌───────────────────────────────────────────────────────────┐
         │       whatt.io AI Vision — 5-Sensor Fusion Engine         │
         │  • On-device decoding (QR, GS1, JSON, EAN/UPC, Code 128)  │
         │  • Catalog-RAG Multimodal Vision & Industrial OCR (BYOK)  │
         │  • Supervised Transitive Carrier Learning                 │
         └─────────────────────────────┬─────────────────────────────┘
                                       │
                                       ▼
         ┌───────────────────────────────────────────────────────────┐
         │         4-Pillar Open Federated Carrier Data Lake         │
         │  1. Sovereign Edge (Device LocalStorage Alias Graph)      │
         │  2. Git Open Community Registry (open_carrier_mappings)   │
         │  3. Self-Hosted PostgreSQL + pg_trgm Fuzzy Data Lake      │
         │  4. Direct GS1 Digital Link Pass-Through (Zero Lookup)    │
         └─────────────────────────────┬─────────────────────────────┘
                                       │
                                       ▼
         ┌───────────────────────────────────────────────────────────┐
         │    AUTHORITATIVE DIGITAL PRODUCT PASSPORT (ANY PLATFORM)  │
         │   https://brand.com/01/...  |  https://whatt.io/p/...     │
         │   https://dpp.oem.eu/...    |  Any ESPR-compliant host    │
         └───────────────────────────────────────────────────────────┘
```

### 1.2 The Four Carrier Failure Modes Solved

![When the Paper Sticker Fades or Peels Off Over a 15-Year Lifecycle](./images/worn-sticker-problem.jpg)
*Over a 5–20 year product lifecycle, adhesive stickers scratch, fade, and peel — while laser-etched serials, retail barcodes, and physical geometry remain intact.*

| Real-World Scenario | Traditional QR-Only DPP | `whattio/AI-vision-app` Multi-Carrier Resolution |
| :--- | :--- | :--- |
| **Retail box thrown away; only product remains** | QR on packaging is lost forever. | Sensor 2 (Chassis Serial OCR) or Sensor 3 (Visual AI shape match) resolves parent Model DPP + Unit Twin. |
| **Factory already prints EAN-13 & Amazon FNSKU** | Requires new label line and extra adhesive sticker. | Sensor 4 (GTIN) and Sensor 5 (ASIN) map directly to the DPP URL with zero packaging redesign. |
| **Electronics already carry internal JSON/MAC QR** | Non-URL QR payload fails standard smartphone browsers. | Sensor 1 (`parseSmartQrText`) parses JSON/delimited `MAC`/`ArtNr`/`SKU` locally and resolves both Model and Unit DPP. |
| **Worn, painted, or stripped product at recycler** | Optical barcode and QR scanning fail completely. | Sensor 3 (Visual AI + Catalog RAG + `pg_trgm` fuzzy match) identifies model silhouette and recovers dismantling/material data. |

---

## 2. Regulatory & Economic Mandate: Zero Vendor Lock-In Under EU ESPR

### 2.1 The Legal Trap of Proprietary Carrier Gatekeepers

Unlike a URL-bearing QR code, **"dumb" physical identifiers**—such as a 13-digit EAN barcode (`0886111306385`), an Amazon FNSKU (`X0029D2DA9`), a chassis serial (`9527000100012`), or a visual feature descriptor (`Reolink | RLC-810A 4K PoE Camera`)—do not embed an HTTP domain. Resolving them to a DPP URL requires an intermediary lookup index.

If that intermediary index is owned by a closed commercial SaaS vendor, a structural monopoly emerges:
- Every scan by a consumer, repairer, or recycler passes through a private tollbooth.
- Manufacturers face vendor lock-in and exit fees to move their passport hosting.
- If the intermediary shuts down, billions of physical identifiers break overnight.

Under **Regulation (EU) 2024/1781 (ESPR)**—specifically **Article 10(2)(b)** and the **CEN/CENELEC/ETSI harmonized DPP carrier framework**—access to Digital Product Passport data carriers and unique product identifiers must be:
- **Free of charge** to consumers, economic operators, independent repairers, recyclers, customs, and market surveillance authorities;
- **Open, interoperable, and machine-readable** across member states;
- **Non-discriminatory** and free from single-vendor hardware or software lock-in.

### 2.2 Why GNU AGPLv3 + Open Source Solves the Governance Problem

By publishing the complete source code of `whattio/AI-vision-app` under **GNU AGPLv3** (with an optional Commercial License for proprietary OEM embedding):
1. **No gatekeeper—not even whatt.io—can enclose the resolver.** Any manufacturer, industry consortium, municipality, or recycler can audit, fork, rebuild, and self-host the entire stack on their own infrastructure.
2. **Every smartphone becomes a universal DPP reader.** Independent repair shops and municipal WEEE recycling centers do not need 50 proprietary brand apps or dedicated handheld scanner leases; any modern mobile browser suffices.
3. **Self-hosters own their Data Lake and AI keys.** Operators supply their own AI API key (server-side or browser-only BYOK) and control their own PostgreSQL Data Lake with zero mandatory phone-home telemetry (`/api/telemetry` is inert by design).

---

## 3. The 5-Sensor Physical Capture & Carrier Fusion Architecture

Implemented in [`src/views/CaptureWizardView.tsx`](../src/views/CaptureWizardView.tsx), the capture engine orchestrates **five specialized physical sensors** inside a unified session state (`sensorData`), allowing an operator to scan a single carrier or fuse multiple carriers together in any order.

### Sensor 1 — Dual-QR, GS1 Digital Link & Industrial Smart-Matrix Scanner
- **Source:** [`src/views/wizard/QrScannerStep.tsx`](../src/views/wizard/QrScannerStep.tsx) & [`src/lib/gs1Parser.ts`](../src/lib/gs1Parser.ts)
- **On-Device Execution:** 100% local in the browser via `html5-qrcode` (zero cloud dependency).
- **Capabilities:**
  1. **Dual-QR Session Capture:** Captures *both* a Model DPP URL and a Unit Identity label in one uninterrupted camera session without resetting the viewfinder.
  2. **Universal GS1 Digital Link Parser:** Offline extraction of primary Application Identifiers (`01` GTIN, `8013`/`8019` CPID, `414` GLN, `8004` GIAI, `8003` GRAI, `8018` GSIN, `250` ITIP, `253` GDTI) and qualifiers (`21` Serial, `10` Batch/Lot, `22` Variant, `11`/`13`/`15`/`17` Dates, `422` Country of Origin) from both path segments and query parameters.
  3. **Industrial Non-URL "Smart QR" Heuristics (`parseSmartQrText`):** Many industrial and Asian electronics manufacturers print non-URL QR codes containing raw JSON (`{"mac":"53:32:EB:9A:00:23","sku":"987654","name":"..."}`) or delimited key-value pairs (`Product: Camera SE; MAC: 53:32:EB:9A:00:23; ArtNr: 987654`). A 4-pass parser extracts labeled fields, unlabeled EUI-48/EUI-64 MAC addresses, numeric/alphanumeric SKUs, and product names—automatically populating both Unit Serial (Sensor 2) and Model SKU (Sensor 4/5) slots.

### Sensor 2 — Industrial Serial & PCB MAC OCR
- **Source:** [`src/views/wizard/OcrScannerStep.tsx`](../src/views/wizard/OcrScannerStep.tsx)
- **Purpose:** Reads laser-etched serial numbers on anodized aluminum, stamped rating plates, and silk-screened PCB MAC addresses where paper stickers cannot survive.
- **Technical Design:** Uses multimodal vision inference (`POST /api/gemini/analyze`) with an industrial-hardened prompt that prioritizes 1D/2D barcode line geometry when visible alongside human-readable text, strips prefixes (`S/N`, `MAC`), enforces alphanumeric normalization (5–32 chars), and applies explicit `0` (digit zero) vs. `O` (letter O) disambiguation tailored to industrial serial plates.

### Sensor 3 — Multimodal AI Vision (Zero-Label Shape Recognition + Catalog RAG)
- **Source:** [`src/views/wizard/VisualAiStep.tsx`](../src/views/wizard/VisualAiStep.tsx)
- **Purpose:** The ultimate **zero-label fallback**. When every barcode, QR code, and rating plate has been removed, damaged, or obscured, the user simply photographs the physical product.
- **Catalog-RAG Prompt Grounding:** Before dispatching the image to the Vision Language Model, the client fetches `GET /api/catalog`—returning the distinct `(brand, product_name)` pairs currently registered in the Data Lake—and injects them directly into the vision prompt:
  - If the photographed object visually matches a known Data Lake model (by contour, lens geometry, enclosure proportions, surface finish, or visible branding), the model is instructed to emit the **exact canonical brand and model string** from the catalog, maximizing downstream resolution precision.
  - It also extracts any visible `sku` / `ArtNo` printed on the chassis and auto-populates Sensor 4 when found.
- **Human-in-the-Loop Verification & Comparative Validation:**
  - Operators confirm the visual hypothesis with four explicit actions: **Exact Match**, **Only Brand Is Correct**, **Modify Brand**, or **I Don't Know**—preventing hallucinated labels from polluting the Data Lake.
  - Supports **Comparative Visual Validation mode**: given an optional target DPP URL, the AI visually verifies whether the physical object in front of the camera actually matches the claimed passport (`match: true | false`), providing lightweight physical anti-counterfeit / mismatch checking.

### Sensor 4 — Existing 1D Retail Barcodes (GTIN / EAN-13 / EAN-8 / UPC-A / UPC-E)
- **Source:** [`src/views/wizard/QrScannerStep.tsx`](../src/views/wizard/QrScannerStep.tsx) (`mode="GTIN"`)
- **Purpose:** Turns the universal 1D retail barcode already printed on virtually every consumer product globally into a DPP discovery carrier.
- **Offline + Open Fallback:** Decodes `EAN_13`, `EAN_8`, `UPC_A`, and `UPC_E` locally on-device, resolves against the 4-pillar Data Lake (`identifier_type = 'GTIN'`), and falls back to public product metadata enrichment if the GTIN has not yet been anchored to a DPP.

### Sensor 5 — Marketplace & Warehouse Logistics Barcodes (Amazon ASIN / FNSKU)
- **Source:** [`src/views/wizard/QrScannerStep.tsx`](../src/views/wizard/QrScannerStep.tsx) (`mode="ASIN"`)
- **Purpose:** Decodes `CODE_128` fulfillment labels (Amazon ASIN `B0...` and FNSKU `X00...`) affixed during e-commerce distribution, bridging warehouse logistics identifiers straight into circularity and post-sale repair passports.

### Multi-Sensor Certainty Fusion Scoring

| Zero-Label Multimodal Visual AI | Industrial Laser-Etched Serial OCR |
| :---: | :---: |
| ![Visual AI Zero-Label Scanning](./images/visual-ai-scan.jpg) | ![Macro Industrial OCR](./images/macro-ocr.jpg) |

To give operators immediate visual feedback before committing a resolution, `CaptureWizardView.tsx` computes real-time **Model Certainty** and **Unit Certainty** scores:

| Target Level | Deterministic Ground Truth (100%) | Probabilistic / Secondary Fusion |
| :--- | :--- | :--- |
| **Model DPP** | Official QR / GS1 Digital Link URL (`100%`) | `GTIN` (`+80%`) · `ASIN` (`+80%`) · `AI Vision` (`+60%`) — capped at `100%` when fused (e.g., `GTIN + AI Vision = 100%`). |
| **Unit DPP** | Serialized QR / GS1 AI `(21)` / Smart QR MAC (`100%`) | `Serial OCR` (`+95%`) — escalates the resolved Model DPP into a unit-level Digital Twin (`/SN/{serial}`). |

---

## 4. Supervised Transitive Learning: How Existing Carriers "Learn" Their DPPs

This is the core intellectual innovation of `whattio/AI-vision-app`. Instead of manually maintaining brittle, centralized barcode spreadsheets forever, **the system learns cross-carrier equivalence graphs automatically through normal scanning workflows.**

### 4.1 The Two-Phase Learning & Resolution Lifecycle

#### Phase A — Supervised Transitive Learning ("Learn Once")

Whenever *any* user—a manufacturer during QA, a warehouse operator, a retailer, or a consumer holding a brand-new product—scans a **Ground-Truth Anchor** (such as an official DPP QR code or GS1 Digital Link) together with **one or more pre-existing physical carriers** (the EAN barcode on the box, the Amazon FNSKU sticker, the internal JSON QR, and/or a photo captured via Visual AI), `CaptureWizardView.handleResolveModel()` executes supervised transitive linking:

```text
  OPERATOR SCANS NEW PRODUCT (ONE-TIME ANCHORING EVENT)
  ┌─────────────────────────────────────────────────────────────────────┐
  │  Ground-Truth Anchor (Sensor 1 QR):                                 │
  │    https://brand.example/01/0886111306385   (Canonical Model DPP)   │
  │                                                                     │
  │  Co-Observed Existing Carriers in Same Session:                     │
  │    • Sensor 4 (GTIN)   ──► "0886111306385"                          │
  │    • Sensor 5 (ASIN)   ──► "X0029D2DA9"                             │
  │    • Sensor 1 (Smart)  ──► "Reolink Camera SE" / SKU "987654"       │
  │    • Sensor 3 (AI Vis) ──► "Reolink | Reolink RLC-810A 4K PoE Cam"  │
  └───────────────────────────────┬─────────────────────────────────────┘
                                  │
                     DataLake.linkAliasToAnchor()
                     1. Edge LocalStorage Alias Graph
                     2. POST /api/mappings (Data Lake)
                                  ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │                 DATA LAKE: `asset_mappings` GRAPH                   │
  │                                                                     │
  │  (GTIN,         "0886111306385")        ──► Canonical DPP  [0.50+]  │
  │  (ASIN,         "X0029D2DA9")           ──► Canonical DPP  [0.50+]  │
  │  (AI_INFERENCE, "Reolink | RLC-810A...")──► Canonical DPP  [0.50+]  │
  │                                                                     │
  │  ON CONFLICT (raw_identifier, identifier_type):                     │
  │     confidence_score = LEAST(1.00, confidence_score + 0.10)         │
  └─────────────────────────────────────────────────────────────────────┘
```

Notice two crucial properties of this transitive learning model:
1. **Chained Transitive Expansion:** Even without an official QR code in a later session, if a user scans a *previously learned* EAN barcode alongside an *unseen* Amazon ASIN or takes a *new* Visual AI photo, the learned anchor becomes the session's `activeAnchorUrl`, and the unseen carrier is transitively linked to the exact same canonical DPP!
2. **Bayesian-Style Confidence Reinforcement:** Every independent corroboration of an `(identifier_type, raw_identifier)` pair triggers PostgreSQL's `ON CONFLICT DO UPDATE` clause, incrementing `confidence_score` (`+0.10` per corroboration, capped at `1.00`). Factory-signed or manufacturer ERP insertions enter at `0.95–1.00`, while crowdsourced field observations start at `0.50` and harden organically as independent operators verify the same mapping.

#### Phase B — Zero-Sticker Resolution ("Resolve Forever")

Months or years later, when the retail box is gone and the DPP QR sticker has worn off, a repair technician or recycler encounters the physical product:

```text
  RECYCLER / TECHNICIAN SCANS DAMAGED PRODUCT (NO QR STICKER)
  ┌─────────────────────────────────────────────────────────────────────┐
  │  Option 1: Scans existing 1D EAN barcode ("0886111306385")          │
  │     ──► GET /api/resolve?type=GTIN&value=0886111306385              │
  │     ──► Exact indexed match in `asset_mappings` (< 5 ms)            │
  │                                                                     │
  │  Option 2: Zero labels left — takes photo with Visual AI (Sensor 3) │
  │     ──► Step 1: GET /api/catalog (loads known Data Lake models)     │
  │     ──► Step 2: Multimodal VLM (Catalog-RAG) emits:                 │
  │                 "Reolink | Reolink RLC-810A 4K PoE Camera"          │
  │     ──► Step 3: GET /api/resolve?type=AI_INFERENCE&value=...        │
  │     ──► Step 4: PostgreSQL `pg_trgm` trigram similarity (> 0.4)     │
  │                 ranks candidates by highest lexical/semantic match  │
  └───────────────────────────────┬─────────────────────────────────────┘
                                  ▼
  ┌─────────────────────────────────────────────────────────────────────┐
  │  CANONICAL MODEL DPP RESOLVED + OPTIONAL UNIT TWIN ESCALATION       │
  │  • Fetches live authoritative JSON via SSRF-safe `/api/dpp-proxy`   │
  │  • If Sensor 2 (Chassis Serial OCR) also captured S/N `9527000...`, │
  │    instantiates Unit Digital Twin at `/SN/9527000...` linked to     │
  │    the parent Model DPP URL.                                        │
  └─────────────────────────────────────────────────────────────────────┘
```

### 4.2 Why `pg_trgm` Fuzzy Resolution Matters for Multimodal Vision

Visual Language Models are inherently probabilistic: on Monday, under bright workshop lighting, a VLM may output `"Reolink | RLC-810A 4K Security Camera"`, whereas on Friday, under dim warehouse LEDs, it may output `"Reolink | RLC-810A PoE Camera 4K"`.

An exact-string SQL lookup would fail. `whattio/AI-vision-app` combines **two complementary stabilization layers**:
1. **Upstream Stabilization (Catalog RAG):** Injecting known `(brand, product_name)` tuples from `GET /api/catalog` biases the VLM toward the exact registered canonical phrasing.
2. **Downstream Stabilization (`pg_trgm` Trigram Similarity):** In `server.js`, `type === 'AI_INFERENCE'` queries PostgreSQL's trigram similarity operator:
   ```sql
   SELECT target_dpp_url, product_name, brand, thumbnail_url, confidence_score, source,
          similarity(raw_identifier, $1) AS sim
   FROM asset_mappings
   WHERE identifier_type = 'AI_INFERENCE'
     AND similarity(raw_identifier, $1) > 0.4
   ORDER BY sim DESC
   LIMIT 1;
   ```
   Indexed with a PostgreSQL GIN trigram index (`gin_trgm_ops`), this resolves noisy visual descriptions back to deterministic DPP anchor URLs in milliseconds without requiring a separate vector database infrastructure for small-to-medium catalogs—while remaining cleanly extensible to `pgvector` multimodal image embeddings at enterprise scale.

### 4.3 Resolution Priority Waterfall

When multiple sensors are populated in a single capture session (`CaptureWizardView.tsx`), the resolver evaluates them in strict deterministic-to-probabilistic priority order:

1. **Direct Official QR / GS1 Digital Link URL** *(Highest Authority — Ground Truth)*
2. **Data Lake Lookup via 1D GTIN / EAN / UPC** *(Exact Match)*
3. **Data Lake Lookup via Smart QR Product/SKU Identity** *(Heuristic Exact/Fuzzy)*
4. **Data Lake Lookup via Warehouse ASIN / FNSKU** *(Exact Match)*
5. **Data Lake Lookup via Visual AI Extracted Chassis SKU** *(Exact Match)*
6. **Data Lake Lookup via Visual AI Multimodal Descriptor (`Brand | Name`)** *(Trigram Fuzzy Match)*

---

## 5. The 4-Pillar Federated Data Lake Architecture

![4-Pillar Open Federated Carrier Data Lake](./images/open-datalake.jpg)

To prevent vendor lock-in across individual consumers, open-source communities, and multi-million-unit industrial enterprises, carrier resolution operates across **four progressive tiers** (see also [`docs/OPEN_SOURCE_DATALAKE_STRATEGY.md`](./OPEN_SOURCE_DATALAKE_STRATEGY.md)):

| Pillar | Storage Layer | Infrastructure Needed | Ideal Use Case |
| :--- | :--- | :--- | :--- |
| **1. Sovereign Edge** | Browser `localStorage` (`carrier_lens_mappings`) | **Zero servers** (runs on phone) | Personal DPP wallet, offline field inspection, zero-account privacy. |
| **2. Git Open Registry** | `data/open_carrier_mappings.json` | **Zero database** (bundled JSON) | Peer-reviewed community & brand baseline mappings versioned via GitHub PRs. |
| **3. Self-Hosted Data Lake** | PostgreSQL + `pg_trgm` (`asset_mappings`) | Neon Serverless / Supabase / Docker PG | Enterprises, factories, recyclers, and regional consortia managing millions of serials & fuzzy AI vision lookups. |
| **4. Federated GS1 Direct** | Direct HTTPS GS1 Digital Link URI | **Zero intermediary lookup** | Long-term convergence where GS1 URIs self-resolve directly to manufacturer domains in `< 2 ms`. |

### Core Data Lake Schema (`asset_mappings`)

```sql
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS asset_mappings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    raw_identifier VARCHAR(255) NOT NULL,
    identifier_type VARCHAR(50) NOT NULL,        -- GTIN | ASIN | SERIAL | MAC | QR | AI_INFERENCE
    target_dpp_url VARCHAR(512) NOT NULL,        -- Authoritative manufacturer DPP URL (any platform)
    product_name VARCHAR(255),
    brand VARCHAR(255),
    thumbnail_url VARCHAR(512),
    source VARCHAR(100) DEFAULT 'USER_CROWDSOURCED',
    confidence_score NUMERIC(3, 2) DEFAULT 0.50,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(raw_identifier, identifier_type)
);

CREATE INDEX IF NOT EXISTS idx_asset_mappings_type_raw
    ON asset_mappings (identifier_type, raw_identifier);

CREATE INDEX IF NOT EXISTS idx_asset_mappings_raw_trgm
    ON asset_mappings USING GIN (raw_identifier gin_trgm_ops);
```

---

## 5A. Complementary Paths: `whatt.io Core` (US 11,989,613 B1) & Open Standards Interoperability

Full circularity spans two distinct asset populations that must resolve into the same verifiable Digital Product Passport ecosystem:

1. **Born-Digital Assets (`whatt.io Core`, Greenfield):** Products equipped at manufacturing with canonical **GS1 Digital Link** identifiers (`EN 18219:2026` & `EN 18220:2026`), structured **CIRPASS-2** payloads, and optional cryptographic NFC/URL carrier binding protected under granted patent **US 11,989,613 B1**.
2. **Legacy Assets Already in the Wild (`whatt.io AI Vision`, Brownfield):** Billions of physical products already deployed across homes, factories, ITAD centers, and recycling facilities that carry only a retail EAN/GTIN barcode, ASIN, laser-etched serial number, or recognizable physical shape. AI Vision's 5-sensor lens resolves these existing identifiers via the **Open Federated Data Lake** without waiting for factory relabeling.

### Optional Interoperability with ISO 20435:2026

For ecosystems adopting **ISO 20435:2026** (*Framework for representing physical assets using tokens*, ISO/TC 307 WG 8 / ISO/IEC JTC 5), AI Vision's visual capture pipeline naturally aligns with three foundational open-standards patterns:

- **Visual PAI Extraction & Deterministic Identity (Clauses 6.3–6.4):** When Manufacturer, Model/Part Number, and Serial Number are read visually via OCR, hashing the canonical Physical Asset Identifiers with `SHA-256` yields a 256-bit **Deterministic ID (DID)** (a raw SHA-256 digest, distinct from W3C `did:` URIs) and a 12-character Base58 **Universal Serial Number (USN)** (`XXXX-XXXX-XXXX`, shifting one character right on collision). Even if external labels are destroyed a decade later at a recycling plant, reading the engraved nameplate recovers the exact identifier.
- **Public vs. Access-Controlled Data Separation (Clause 12 / CIRPASS-2):** Open public circularity data (LCA carbon, repair guides, public Substances of Concern / Critical Raw Materials declarations) remains freely accessible over open HTTPS, while commercially sensitive fields (proprietary BOMs, supplier pricing) remain encrypted per object using standard authenticated encryption (`AES-256-GCM`) under role-based access control.
- **Binary Merkle Integrity Verification:** Hashing public and encrypted data objects into a standard domain-separated binary Merkle tree (`SHA-256(0x00 || leaf)` for leaves, `SHA-256(0x01 || left || right)` for internal nodes) produces a single compact 32-byte `roothash` that proves end-to-end integrity without exposing confidential payloads.

*An interactive, client-side WebCrypto lab demonstrating these open mechanisms is live at **[aivision.whattio.me/#standards-lab](https://aivision.whattio.me/#standards-lab)**.*

---

## 6. Agentic Interoperability: Model Context Protocol (MCP)

Physical circularity is not only performed by humans holding smartphones—it is increasingly executed by **automated factory laser stations, warehouse vision gates, ERP synchronization bots, and robotic WEEE disassembly lines**.

`whattio/AI-vision-app` ships a first-class **Model Context Protocol (MCP)** server (`protocolVersion: 2025-11-05`) exposed simultaneously over:
- **Streamable HTTP JSON-RPC 2.0:** `POST /api/mcp`
- **Local Process `stdio`:** `npm run mcp` (`mcp/index.js`)

| MCP Tool | Role in Autonomous DPP Pipelines |
| :--- | :--- |
| `vision_resolve_carrier` | Auto-detects carrier syntax (`GS1_DIGITAL_LINK`, `MAC`, `GTIN`, `ASIN`, `QR`, `SERIAL`) and resolves to the canonical DPP URL. |
| `vision_register_mapping` | Allows factory ERP connectors or automated laser-engravers to register authoritative `(carrier → DPP)` mappings at `confidence_score = 1.0`. |
| `vision_search_mappings` | Enables audit bots and compliance engineers to query existing carrier coverage by brand, model, or carrier type. |
| `vision_parse_gs1_digital_link` | Pure offline parser extracting GS1 Application Identifiers and qualifiers for downstream validation. |
| `vision_inspect_dpp` | Fetches structured JSON-LD DPP payloads from *any* manufacturer domain through the SSRF-hardened proxy. |
| `vision_multimodal_analyze` | Invokes multimodal vision analysis on base64 or HTTP product imagery (accepting server key or per-call BYOK `api_key`). |
| `vision_get_stats` | Reports live carrier counts, sensor distribution, and active Data Lake storage mode. |

Full JSON-RPC payloads and Claude / Cursor / Antigravity client configs are documented in [`docs/MCP_SPECIFICATION.md`](./MCP_SPECIFICATION.md).

---

## 7. Security, Privacy & Governance Threat Model

1. **SSRF-Hardened Universal DPP Proxy (`/api/dpp-proxy` & `vision_inspect_dpp`):**
   - Strictly restricts schemes to `http:` and `https:`.
   - Explicitly blocks loopback (`localhost`, `127.0.0.1`, `0.0.0.0`, `::1`), RFC-1918 private ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), and internal DNS suffixes (`.local`, `.internal`).
2. **Bring-Your-Own-Key (BYOK) AI Privacy:**
   - Users can supply their own Gemini API key in browser settings (`x-gemini-api-key` request header). The Express backend forwards the request ephemerally without writing client keys to disk or logs.
   - No AI model weights are committed to the repository, keeping the codebase lightweight, auditable, and free of license-mixing risks.
3. **Air-Gap & Zero-Telemetry Default:**
   - External commercial proxy routes (`/whatt-proxy`, `/id-proxy`, `/explorer-proxy`, `/aegis-proxy`) are **disabled by default** (`ENABLE_WHATTIO_CORE_PROXY=false`), returning HTTP `503` unless explicitly opted in by the operator.
   - `/api/telemetry` is permanently inert (`telemetry: "disabled_open_source"`).
4. **Data Lake Trust Tiers & Anti-Poisoning Governance:**
   - Public crowdsourced registries face spoofing risks if unmoderated. The `asset_mappings.source` and `confidence_score` columns enable operators to enforce trust policies:
     - **Tier 1 (`1.00`, Authoritative):** `MANUFACTURER_ERP`, `FACTORY_LASER_ENGRAVER`, `COMMUNITY_OPEN_CATALOG` (PR-reviewed).
     - **Tier 2 (`0.85–0.95`, Verified Agent/Operator):** `AI_AGENT_MCP`, `AI_AGENT_SUPERVISED`.
     - **Tier 3 (`0.50+`, Crowdsourced):** `USER_CROWDSOURCED` (requires multi-party corroboration or cryptographic manufacturer signature verification before promotion in high-assurance deployments).

---

## 8. Roadmap & Call for Open Collaboration

The long-term vision of `whattio/AI-vision-app` is an open, federated **Physical-to-Digital Identity Fabric** for the European and global circular economy:

- **Swappable Local VLM Backends:** Extending `/api/gemini/analyze` with OpenAI-compatible vision endpoints so air-gapped factories and edge appliances (such as Arduino Ventuno Q or local GPU workstations running Ollama / Qwen-VL / Gemma multimodal models) can run 100% offline visual recognition with zero cloud egress.
- **Multimodal Vector Embeddings (`pgvector`):** Complementing `pg_trgm` text similarity with dense visual embeddings (CLIP / SigLIP) so unlabeled physical components can be matched purely by geometry even when brand names are completely absent.
- **Cryptographic Attestation of Carrier Mappings:** Signing manufacturer-originated `(GTIN / Serial / MAC → DPP)` assertions with W3C Verifiable Credentials / Ed25519 proofs so federated Data Lakes can verify provenance mathematically.

### Build It Yourself Today

This repository includes the full frontend, backend, database initializer, and MCP server source code so any developer, brand, or recycler can rebuild the app from scratch, plug in their own AI API key, and stand up their own Data Lake in minutes.

**Continue to the step-by-step engineering guide:**
👉 **[Build, AI API Key & Data Lake Setup Guide (`docs/SETUP_AND_DATALAKE_GUIDE.md`)](./SETUP_AND_DATALAKE_GUIDE.md)**

---

*Published by **Asgaard Technology / whatt.io** (created by Stefan Larsson) under GNU AGPLv3 + Dual Commercial License.*
