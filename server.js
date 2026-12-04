import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { neon } from '@neondatabase/serverless';
import path from 'path';
import { fileURLToPath } from 'url';
import { createProxyMiddleware } from 'http-proxy-middleware';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import { VISION_MCP_TOOLS } from './mcp/tools.js';
import { executeVisionTool } from './mcp/handler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load Open-Source Community Carrier Mappings
let openMappings = [];
const openMappingsPath = path.join(__dirname, 'data', 'open_carrier_mappings.json');
try {
  if (fs.existsSync(openMappingsPath)) {
    openMappings = JSON.parse(fs.readFileSync(openMappingsPath, 'utf8'));
    console.log(`[Open Catalog] Loaded ${openMappings.length} community carrier mappings.`);
  }
} catch (err) {
  console.warn('[Open Catalog] Failed to load local JSON catalog:', err.message);
}

dotenv.config();

const app = express();
app.set('trust proxy', true);
app.use(cors());

// Explicitly grant camera permissions for modern browsers & PWAs
app.use((req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(self "*"), microphone=()');
  next();
});

// Initialize optional PostgreSQL / Neon database connection.
// When DATABASE_URL is omitted, the app runs 100% standalone using the bundled Open Catalog & in-memory store.
const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;

// Optional opt-in commercial / external proxy bridges (disabled by default for standalone & air-gap sovereignty)
const enableCoreProxy = String(process.env.ENABLE_WHATTIO_CORE_PROXY || 'false').toLowerCase() === 'true';

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'whattio-ai-vision',
    version: '1.1.0',
    mode: sql ? 'postgresql' : 'standalone-local',
    usingDatabase: !!sql,
    coreProxyEnabled: enableCoreProxy
  });
});

if (enableCoreProxy) {
  const coreApiUrl = process.env.WHATTIO_CORE_API_URL || 'https://whatt.io';
  const idResolverUrl = process.env.WHATTIO_ID_RESOLVER_URL || 'https://id.whatt.io';
  const explorerUrl = process.env.WHATTIO_EXPLORER_URL || 'https://explorer.whattio.com';
  const aegisDomain = process.env.ASGAARD_AEGIS_DOMAIN || 'aegis-vault.eu';

  // Opt-in CORS proxy for whatt.io Core APIs
  app.use('/whatt-proxy', createProxyMiddleware({
    target: coreApiUrl,
    changeOrigin: true,
    pathRewrite: { '^/whatt-proxy': '' }
  }));

  // Opt-in CORS proxy for GS1 ID resolver
  app.use('/id-proxy', createProxyMiddleware({
    target: idResolverUrl,
    changeOrigin: true,
    pathRewrite: { '^/id-proxy': '' }
  }));

  // Opt-in CORS proxy for DPP Explorer
  app.use('/explorer-proxy', createProxyMiddleware({
    target: explorerUrl,
    changeOrigin: true,
    pathRewrite: { '^/explorer-proxy': '' }
  }));

  // Opt-in CORS proxy for Aegis Vault nodes
  app.use('/aegis-proxy', createProxyMiddleware({
    target: `https://${aegisDomain}`,
    router: function (req) {
      const parts = req.url.split('/');
      if (parts.length > 1 && parts[1].endsWith(aegisDomain)) {
        return `https://${parts[1]}`;
      }
      return `https://${aegisDomain}`;
    },
    changeOrigin: true,
    pathRewrite: function (reqPath) {
      const parts = reqPath.split('/');
      if (parts.length > 1 && parts[1].endsWith(aegisDomain)) {
        parts.splice(1, 1);
        return parts.join('/') || '/';
      }
      return reqPath;
    }
  }));
} else {
  const disabledProxyHandler = (req, res) => {
    res.status(503).json({
      error: 'CORE_PROXY_DISABLED',
      message: 'External whatt.io Core proxy routes are disabled in standalone/air-gap mode. Set ENABLE_WHATTIO_CORE_PROXY=true in .env to opt in.'
    });
  };
  app.use('/whatt-proxy', disabledProxyHandler);
  app.use('/id-proxy', disabledProxyHandler);
  app.use('/explorer-proxy', disabledProxyHandler);
  app.use('/aegis-proxy', disabledProxyHandler);
}

// --- Local API Endpoints ---
// These require body parsing
app.use('/api', express.json({ limit: '15mb' }));

// Universal SSRF-protected CORS proxy for any manufacturer's DPP endpoint
app.get('/api/dpp-proxy', async (req, res) => {
  const targetUrl = req.query.url;
  if (!targetUrl || typeof targetUrl !== 'string') {
    return res.status(400).json({ error: 'Missing "url" query parameter' });
  }

  try {
    const parsed = new URL(targetUrl);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return res.status(400).json({ error: 'Invalid URL protocol. Only HTTP and HTTPS are permitted.' });
    }
    const hostname = parsed.hostname.toLowerCase();
    // Protect against SSRF to private/loopback network targets
    if (
      hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname === '0.0.0.0' ||
      hostname === '::1' ||
      hostname.endsWith('.internal') ||
      hostname.endsWith('.local') ||
      /^192\.168\./.test(hostname) ||
      /^10\./.test(hostname) ||
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname)
    ) {
      return res.status(403).json({ error: 'Access to private network targets is forbidden.' });
    }

    const fetchUrl = targetUrl.includes('?') ? `${targetUrl}&format=JSON` : `${targetUrl}?format=JSON`;
    const response = await fetch(fetchUrl, {
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'User-Agent': 'whattio-ai-vision/1.1.0 (+https://github.com/whattio/AI-vision-app)'
      }
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const json = await response.json();
      return res.status(response.status).json(json);
    } else {
      const text = await response.text();
      try {
        return res.status(response.status).json(JSON.parse(text));
      } catch {
        return res.status(response.status).send(text);
      }
    }
  } catch (err) {
    console.error('[DPP Proxy] Failed to proxy request:', err.message);
    return res.status(502).json({ error: 'Failed to fetch upstream DPP', message: err.message });
  }
});

// =========================================================================
// Model Context Protocol (MCP) Streamable HTTP Conduit
// Conforms to JSON-RPC 2.0 Specification (protocolVersion 2025-11-05)
// =========================================================================
app.get('/api/mcp', (req, res) => {
  return res.json({
    service: 'whatt.io AI Vision (My Product Passports) MCP Server',
    endpoint: '/api/mcp',
    version: '1.1.0',
    protocolVersion: '2025-11-05',
    specification: 'JSON-RPC 2.0 (Model Context Protocol)',
    license: 'AGPL-3.0-only (Dual Commercial License available — see COMMERCIAL-LICENSE.md)',
    toolsCount: VISION_MCP_TOOLS.length,
    tools: VISION_MCP_TOOLS.map(t => ({ name: t.name, description: t.description }))
  });
});

app.post('/api/mcp', async (req, res) => {
  const { id, method, params } = req.body || {};

  // 1. initialize handshake
  if (method === 'initialize') {
    return res.json({
      jsonrpc: '2.0',
      id: id ?? null,
      result: {
        protocolVersion: params?.protocolVersion || '2025-11-05',
        capabilities: {
          tools: {}
        },
        serverInfo: {
          name: 'whattio-ai-vision',
          version: '1.1.0'
        }
      }
    });
  }

  // 2. notifications/initialized & ping
  if (method === 'notifications/initialized') {
    return res.status(204).end();
  }

  if (method === 'ping') {
    return res.json({
      jsonrpc: '2.0',
      id: id ?? null,
      result: {}
    });
  }

  // 3. tools/list
  if (method === 'tools/list') {
    return res.json({
      jsonrpc: '2.0',
      id: id ?? Date.now(),
      result: {
        tools: VISION_MCP_TOOLS
      }
    });
  }

  // 4. tools/call
  if (method === 'tools/call') {
    const { name, arguments: toolArgs } = params || {};
    if (!name) {
      return res.status(400).json({
        jsonrpc: '2.0',
        id: id ?? Date.now(),
        error: { code: -32602, message: 'Missing tool name in params' }
      });
    }

    try {
      const data = await executeVisionTool(name, toolArgs || {});
      return res.json({
        jsonrpc: '2.0',
        id: id ?? Date.now(),
        result: {
          content: [
            {
              type: 'text',
              text: JSON.stringify(data, null, 2)
            }
          ]
        }
      });
    } catch (err) {
      return res.json({
        jsonrpc: '2.0',
        id: id ?? Date.now(),
        error: {
          code: -32000,
          message: err.message
        }
      });
    }
  }

  return res.status(400).json({
    jsonrpc: '2.0',
    id: id ?? Date.now(),
    error: {
      code: -32601,
      message: `Method '${method}' not found. Supported methods: 'initialize', 'notifications/initialized', 'ping', 'tools/list', 'tools/call'.`
    }
  });
});

// Endpoint to resolve an identifier to a DPP model URL
app.get('/api/resolve', async (req, res) => {
  const { type, value } = req.query;

  if (!type || !value) {
    return res.status(400).json({ error: 'Missing type or value' });
  }

  if (sql) {
    try {
      let result;
      if (type === 'AI_INFERENCE') {
        // Use fuzzy similarity matching for probabilistic AI Vision text outputs
        result = await sql`
          SELECT target_dpp_url, product_name, brand, thumbnail_url, confidence_score, source,
                 similarity(raw_identifier, ${value}) as sim
          FROM asset_mappings
          WHERE identifier_type = ${type} AND similarity(raw_identifier, ${value}) > 0.4
          ORDER BY sim DESC
          LIMIT 1
        `;
      } else {
        // Standard exact match for precise keys like GTIN or ASIN
        result = await sql`
          SELECT target_dpp_url, product_name, brand, thumbnail_url, confidence_score, source
          FROM asset_mappings
          WHERE identifier_type = ${type} AND raw_identifier = ${value}
          LIMIT 1
        `;
      }

      if (result.length > 0) {
        return res.json({ success: true, data: result[0] });
      } else {
        return res.status(404).json({ success: false, error: 'Identifier not found in Data Lake' });
      }
    } catch (error) {
      console.error('Database query failed:', error);
      return res.status(500).json({ error: 'Database query failed' });
    }
  } else {
    // Open Source Flat-File Catalog & In-Memory Mode
    const match = openMappings.find(m =>
      m.raw_identifier.toLowerCase() === String(value).toLowerCase() && (m.identifier_type === type || type === 'AUTO')
    ) || openMappings.find(m => m.raw_identifier.toLowerCase() === String(value).toLowerCase());

    if (match) {
      return res.json({
        success: true,
        data: match,
        mode: 'OPEN_COMMUNITY_CATALOG'
      });
    }
    return res.status(404).json({ success: false, error: 'Identifier not found in Open Catalog' });
  }
});

// Endpoint to insert a new mapping
app.post('/api/mappings', async (req, res) => {
  const { raw_identifier, identifier_type, target_dpp_url, product_name, brand, source } = req.body;

  if (!sql) {
    const newEntry = {
      id: `local-${Date.now()}`,
      raw_identifier,
      identifier_type,
      target_dpp_url,
      product_name: product_name || 'Mapped Model',
      brand: brand || 'Unknown Brand',
      source: source || 'LOCAL_OPEN_WALLET',
      confidence_score: 0.85,
      created_at: new Date().toISOString()
    };
    openMappings.push(newEntry);
    return res.json({ success: true, data: newEntry, mode: 'IN_MEMORY_OPEN_CATALOG' });
  }

  try {
    const result = await sql`
      INSERT INTO asset_mappings (raw_identifier, identifier_type, target_dpp_url, product_name, brand, source, confidence_score)
      VALUES (${raw_identifier}, ${identifier_type}, ${target_dpp_url}, ${product_name}, ${brand}, ${source || 'USER_CROWDSOURCED'}, 0.5)
      ON CONFLICT (raw_identifier, identifier_type) DO UPDATE
      SET confidence_score = LEAST(1.00, asset_mappings.confidence_score + 0.10),
          updated_at = NOW()
      RETURNING *
    `;

    return res.json({ success: true, data: result[0] });
  } catch (error) {
    console.error('Failed to insert mapping:', error);
    return res.status(500).json({ error: 'Failed to insert mapping' });
  }
});

// Endpoint to retrieve a catalog of known products for AI Context (RAG)
app.get('/api/catalog', async (req, res) => {
  if (!sql) {
    const products = openMappings.map(m => ({ product_name: m.product_name, brand: m.brand }));
    return res.json({ success: true, data: products, mode: 'OPEN_CATALOG' });
  }
  try {
    const result = await sql`
      SELECT DISTINCT product_name, brand
      FROM asset_mappings
      WHERE product_name IS NOT NULL AND product_name != 'Unknown' AND product_name != 'Unknown Product'
    `;
    return res.json({ success: true, data: result });
  } catch (error) {
    console.error('Catalog query failed:', error);
    return res.status(500).json({ error: 'Database query failed' });
  }
});

// Endpoint for Gemini AI analysis (Supports Server Key + Client BYOK)
app.post('/api/gemini/analyze', async (req, res) => {
  // Check for client-supplied Bring-Your-Own-Key (BYOK) header or server env key
  const apiKey = req.headers['x-gemini-api-key'] || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(401).json({
      error: 'NO_API_KEY',
      message: 'Google Gemini API key not configured. Add your free key in client Settings (BYOK) or set GEMINI_API_KEY in server .env.'
    });
  }

  const { base64Data, mimeType, prompt, responseMimeType } = req.body;
  if (!base64Data || !prompt) {
    return res.status(400).json({ error: 'Missing image data or prompt' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const requestOptions = {
      model: 'gemini-2.5-flash',
      contents: [
        prompt,
        { inlineData: { data: base64Data, mimeType: mimeType || 'image/jpeg' } }
      ]
    };

    if (responseMimeType) {
      requestOptions.config = { responseMimeType };
    }

    const response = await ai.models.generateContent(requestOptions);

    return res.json({ success: true, text: response.text });
  } catch (error) {
    console.error('Gemini API failed:', error);
    return res.status(500).json({ error: error.message || 'Gemini Vision AI rejected the request.' });
  }
});

// Inert endpoint: Telemetry completely disabled for open-source privacy
app.post('/api/telemetry', (req, res) => {
  return res.json({ success: true, telemetry: 'disabled_open_source' });
});

// Serve static frontend files in production
app.use(express.static(path.join(__dirname, 'dist')));
app.use((req, res, next) => {
  if (req.method === 'GET' && req.accepts('html')) {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  } else {
    next();
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  const hasGeminiKey = !!(process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY);
  const hasDb = !!process.env.DATABASE_URL;
  console.log(`\n===============================================================`);
  console.log(`🔍 whatt.io AI Vision — My Product Passports`);
  console.log(`   Running on port ${PORT}`);
  console.log(`   License: AGPL-3.0-only (Dual Commercial License available)`);
  console.log(`   Open Catalog: ${openMappings.length} verified mappings loaded`);
  console.log(`   Database: ${hasDb ? 'PostgreSQL Connected' : 'Standalone Open Catalog Mode'}`);
  console.log(`   Core Proxy: ${enableCoreProxy ? 'Enabled (Opt-In)' : 'Disabled (Standalone Air-Gap Mode)'}`);
  console.log(`   Gemini AI: ${hasGeminiKey ? 'Server Key Configured' : 'Client BYOK / Settings Mode'}`);
  console.log(`===============================================================\n`);
});
