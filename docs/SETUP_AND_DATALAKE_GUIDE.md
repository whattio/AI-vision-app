# Build, AI API Key & Data Lake Setup Guide

This guide walks you through **rebuilding `whattio/AI-vision-app` from source**, **connecting your own AI Vision API key**, and **standing up your own Carrier-to-DPP Data Lake** (from zero-config local JSON up to a persistent PostgreSQL + `pg_trgm` Data Lake).

> New to the architecture? Start with the **[Technical White Paper (`docs/WHITEPAPER.md`)](./WHITEPAPER.md)** to understand how multi-sensor fusion and supervised transitive learning resolve Digital Product Passports from existing barcodes, serials, and product images.

---

## Prerequisites

- **Node.js 20+** (Node 22 LTS recommended) & `npm`
- **OR** **Docker & Docker Compose** (for containerized build & run)
- *(Optional, for Visual AI & Serial OCR)* A free **Google Gemini API Key** from [Google AI Studio](https://aistudio.google.com/app/apikey)
- *(Optional, for Persistent Data Lake)* A free **[Neon Serverless PostgreSQL](https://neon.tech)** database (supports `pg_trgm` fuzzy visual matching out of the box)

---

## Step 1: Clone & Rebuild From Source

### Option A — Local Node.js Build

```bash
git clone https://github.com/whattio/AI-vision-app.git
cd AI-vision-app

# 1. Create your environment file from the clean template
cp .env.example .env

# 2. Install dependencies
npm install

# 3. Compile TypeScript & build the Vite production bundle (outputs to dist/)
npm run build

# 4. Start the Express API, static frontend, and /api/mcp server
npm start
```

Open **`http://localhost:8080`** in your browser. Verify the server health endpoint:

```bash
curl -s http://localhost:8080/api/health
```

Expected response in zero-config mode:
```json
{
  "status": "ok",
  "service": "whattio-ai-vision",
  "version": "1.1.0",
  "mode": "standalone-local",
  "usingDatabase": false,
  "coreProxyEnabled": false
}
```

### Option B — Live Development Mode (Frontend Hot Reload + Backend)

Run the Express backend and Vite dev server in two terminals:

```bash
# Terminal 1 — Backend API & MCP Server (port 8080)
PORT=8080 npm run backend

# Terminal 2 — Vite React/TypeScript Frontend (proxies /api -> localhost:8080)
npm run dev
```

### Option C — Single-Command Docker Rebuild

```bash
cp .env.example .env
docker compose up --build
```

---

## Step 2: Configure Your AI API Key (Multimodal Vision & Serial OCR)

Sensors **1 (QR / GS1 Digital Link / Smart JSON)**, **4 (1D GTIN / EAN / UPC)**, and **5 (Amazon ASIN / FNSKU)** run **100% offline in the browser** with no API key required.

To activate **Sensor 2 (Industrial Serial & MAC OCR)**, **Sensor 3 (Visual AI Shape Recognition + Catalog RAG)**, and the **`vision_multimodal_analyze`** MCP tool, provide a Google Gemini API key using either method below:

### Method 1 — Server-Side `.env` (Recommended for Team / Self-Hosted Deployments)

1. Generate a free API key at [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey).
2. Add it to your local `.env` file (never commit `.env` to git):
   ```dotenv
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
3. Restart the server (`npm start` or `docker compose up --build`). The startup banner will confirm:
   ```text
   Gemini AI: Server Key Configured
   ```

### Method 2 — Browser-Only BYOK (Bring Your Own Key)

If you leave `GEMINI_API_KEY=` blank on the server:
1. Open the web app and tap **Serial (OCR)** or **AI (Visual Analysis)** (or open the key icon in the top bar).
2. The UI prompts you for your own Gemini API key and stores it **only in your browser's `localStorage`**.
3. On each vision request, the browser sends the key transiently via the `x-gemini-api-key` header; `server.js` forwards the call to Gemini without storing or logging your key.

> **Using a Local / Air-Gapped Vision Model (Ollama, vLLM, Ventuno Q)?**  
> All multimodal requests are isolated in a single handler (`POST /api/gemini/analyze` in [`server.js`](../server.js) and `vision_multimodal_analyze` in [`mcp/handler.js`](../mcp/handler.js)). You can swap the `@google/genai` call for any OpenAI-compatible vision endpoint (e.g., `gemma4`, `llava`, or `qwen2.5-vl` on local GPU/NPU hardware) while keeping the entire 5-sensor UI, Catalog RAG prompt, and Data Lake resolution unchanged.

---

## Step 3: Set Up Your Carrier-to-DPP Data Lake

`whattio/AI-vision-app` supports three progressively scalable Data Lake modes.

### Mode 1 — Zero-Config Open Catalog (Default, No Database Required)

When `DATABASE_URL` is empty:
- The server loads verified seed entries from [`data/open_carrier_mappings.json`](../data/open_carrier_mappings.json).
- New mappings learned during scanning are saved immediately to the user's browser (`localStorage` key `carrier_lens_mappings`) and kept in server memory during the session.
- **How to add permanent offline products without a database:** Edit `data/open_carrier_mappings.json` (or open a Pull Request to contribute public brand mappings back to the community).

### Mode 2 — Persistent Serverless PostgreSQL Data Lake (Neon — Recommended)

To persist learned carrier mappings across all devices, enable confidence reinforcement (`+0.10` per independent corroboration), and unlock **`pg_trgm` fuzzy trigram matching** for Visual AI resolution:

1. Create a free PostgreSQL database at **[neon.tech](https://neon.tech)** (select a region near your users, e.g., EU Central Frankfurt).
2. Copy the **Pooled Connection String** (`postgresql://user:password@ep-...neon.tech/neondb?sslmode=require`).
3. Set `DATABASE_URL` in your `.env`:
   ```dotenv
   DATABASE_URL=postgresql://user:password@ep-your-project.eu-central-1.aws.neon.tech/neondb?sslmode=require
   ```
4. Initialize the Data Lake schema, enable `pg_trgm`, build trigram indexes, and seed initial demo carriers:
   ```bash
   npm run init-db
   ```
   You should see:
   ```text
   ✅ Extension 'pg_trgm' enabled!
   ✅ Schema 'asset_mappings' and indexes created successfully!
   ✅ Data Lake seeding complete!
   ```
5. Start (or restart) the server and verify `/api/health` now reports `"mode": "postgresql"` and `"usingDatabase": true`.

> **Using Standard Self-Hosted PostgreSQL (Local Docker / On-Premises)?**  
> `server.js`, `init-db.js`, and `mcp/handler.js` use `@neondatabase/serverless` (`neon(DATABASE_URL)`), which communicates over Neon's serverless HTTP/WebSocket transport. If you are targeting a standard TCP PostgreSQL server (e.g., local Docker `postgres:16` or on-prem RDS), either run the Neon local proxy or replace `neon(process.env.DATABASE_URL)` with a standard `pg` `Pool` client using the exact same SQL schema in [`init-db.js`](../init-db.js) (ensuring `CREATE EXTENSION IF NOT EXISTS pg_trgm;` is enabled).

---

## Step 4: Teach Your Data Lake New Products (4 Ways)

Once your Data Lake is running, you can populate carrier-to-DPP mappings in four ways:

### 1. Supervised Transitive Learning via the 5-Sensor UI (Zero Code)
1. Open the **Sensor Suite** in your browser.
2. Scan the product's **Official DPP QR / GS1 Digital Link** (Sensor 1 — Ground-Truth Anchor).
3. In the same session, scan the **1D EAN/GTIN barcode** (Sensor 4), **Amazon ASIN** (Sensor 5), and/or snap a photo with **Visual AI** (Sensor 3).
4. Tap **RESOLVE MODEL DPP**. The app automatically persists all co-observed carriers to `POST /api/mappings` linked to the canonical DPP URL.
5. From that moment on, *any* future user can scan **only** the EAN barcode or photograph the bare product without a QR sticker—and the Data Lake will resolve straight to the canonical DPP.

### 2. Programmatic Ingestion via REST API (`POST /api/mappings`)

```bash
curl -X POST http://localhost:8080/api/mappings \
  -H "Content-Type: application/json" \
  -d '{
    "raw_identifier": "07350149210014",
    "identifier_type": "GTIN",
    "target_dpp_url": "https://dpp.yourbrand.com/01/07350149210014",
    "product_name": "Nordic Solar Inverter S4",
    "brand": "NordicEnergy",
    "source": "MANUFACTURER_ERP"
  }'
```

Verify resolution:
```bash
curl -s "http://localhost:8080/api/resolve?type=GTIN&value=07350149210014"
```

### 3. Autonomous Agent Ingestion via MCP (`POST /api/mcp`)

```bash
curl -X POST http://localhost:8080/api/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "tools/call",
    "params": {
      "name": "vision_register_mapping",
      "arguments": {
        "raw_identifier": "SN-2026-88421",
        "identifier_type": "SERIAL",
        "target_dpp_url": "https://dpp.yourbrand.com/01/07350149210014",
        "product_name": "Nordic Solar Inverter S4",
        "brand": "NordicEnergy",
        "confidence_score": 1.0,
        "source": "FACTORY_LASER_ENGRAVER"
      }
    }
  }'
```

### 4. Git-Based Open Community Catalog (`data/open_carrier_mappings.json`)
Append verified public brand entries to [`data/open_carrier_mappings.json`](../data/open_carrier_mappings.json) and submit a Pull Request so every self-hoster benefits out of the box.

---

## Step 5: Mobile Camera & HTTPS Notes

Modern mobile browsers (iOS Safari, Android Chrome) **require a secure HTTPS context** (or `http://localhost`) to grant camera access (`navigator.mediaDevices.getUserMedia`).

- `server.js` automatically sets `Permissions-Policy: camera=(self "*"), microphone=()`.
- When testing on a smartphone over LAN or the public internet, terminate TLS in front of port `8080` using **Nginx**, **Caddy**, **Cloudflare Tunnel**, or **Google Cloud Run** (see optional [`deploy.sh`](../deploy.sh)).
- On desktop `http://localhost:8080`, webcam access works directly without TLS.

---

## Step 6: Verify MCP & Standalone Readiness

Run a quick JSON-RPC handshake test against your running instance:

```bash
# 1. Initialize MCP session
curl -s -X POST http://localhost:8080/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-05","capabilities":{},"clientInfo":{"name":"verify","version":"1.0"}}}'

# 2. List all 7 tools
curl -s -X POST http://localhost:8080/api/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
```

For full MCP client integrations (Claude Desktop, Cursor, Antigravity), see **[`docs/MCP_SPECIFICATION.md`](./MCP_SPECIFICATION.md)**.
