# Open Source Architecture: The Decentralized Mapping Data Lake

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](../LICENSE)
[![Commercial License](https://img.shields.io/badge/Commercial_License-Available-gold.svg)](../COMMERCIAL-LICENSE.md)
[![Sovereign Open Source](https://img.shields.io/badge/Architecture-Zero_Vendor_Lock--in-blue.svg)](https://my.product-passports.eu)

Author: **Asgaard Technology / [whatt.io](https://whatt.io)** (created by Stefan Larsson)  
Platform: **`my.product-passports.eu`** · Repository: **`github.com/whattio/AI-vision-app`**

---

## ⚡ The Challenge: Bridging Dumb Carriers to Smart Passports

Physical products already have billions of "dumb" physical data carriers in the field:
- **Laser-etched serial numbers** (`SN-9481-AK`)
- **PCB MAC addresses** (`00:1A:2B:3C:4D:5E`)
- **1D Retail EAN/UPC Barcodes** (`0886111306385`)
- **Marketplace Warehouse Labels** (Amazon `ASIN: X0029D2DA9`)

Unlike a standard QR code, these identifiers **do not contain a URL**. To discover their Digital Product Passport (DPP), an intermediary lookup is required.

In proprietary software, a vendor puts this lookup behind a paywalled, central cloud database. **Under the EU Ecodesign for Sustainable Products Regulation (ESPR 2024/1781), this is illegal**: access to product passport data must remain open, non-discriminatory, and free from single-vendor lock-in.

---

## 🏛️ The 4-Pillar Open Source Strategy

```
                                  [ Physical Product Carrier ]
                               (Serial, MAC, Barcode, ASIN, QR)
                                              │
                                              ▼
                        ┌───────────────────────────────────────────┐
                        │   my.product-passports.eu Sensor Engine   │
                        └─────────────────────┬─────────────────────┘
                                              │
               ┌──────────────────────────────┼──────────────────────────────┐
               │                              │                              │
               ▼                              ▼                              ▼
     [ 1. Sovereign Edge ]         [ 2. Git Open Registry ]       [ 3. Self-Hosted DB ]
       Device LocalStorage            data/mappings.json            Postgres / SQLite
       • Zero servers needed          • Crowdsourced via PRs         • Private ERP / Factory
       • Offline on phone             • Versioned in GitHub          • Multi-million serials
       • Export / Import JSON         • Zero-config seed             • Owned by enterprise
               │                              │                              │
               └──────────────────────────────┼──────────────────────────────┘
                                              │
                                              ▼
                             [ 4. Decentralized GS1 Link ]
                                 Direct Domain Resolution
                                 https://brand.com/01/...
```

---

### Pillar 1: Sovereign Edge (Client-First Local Storage)
- **How it works**: Every smartphone, tablet, or handheld terminal that runs the app functions as its own localized Data Lake.
- **Privacy**: When a user scans and links a product ("I Own This" or "Wishlist"), the mapping is saved directly into their browser's `localStorage` / `IndexedDB`.
- **Zero Accounts**: No registration, no login, no central logging.
- **Portability**: Users can export their entire local collection as an open `mappings_backup.json` file and import it on any device.

---

### Pillar 2: Git-Based Open Registry (`data/open_carrier_mappings.json`)
- **How it works**: Modeled after successful open-source data registries like **OpenStreetMap, IANA Timezones, and Adblock Filter Lists**.
- **Community & Manufacturer PRs**: A manufacturer or open-source contributor can add their products by submitting a GitHub Pull Request:
  ```json
  {
    "raw_identifier": "0886111306385",
    "identifier_type": "GTIN",
    "target_dpp_url": "https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802",
    "product_name": "Reolink RLC-810A 4K PoE Camera",
    "brand": "Reolink",
    "source": "COMMUNITY_OPEN_CATALOG"
  }
  ```
- **Zero Database Costs**: Developers and users who clone the repository immediately get offline access to peer-reviewed, verified mappings without needing to spin up a PostgreSQL instance.

---

### Pillar 3: Self-Hostable Enterprise Database (PostgreSQL / SQLite)
- **For Manufacturers, Factories & Logistics**:
  - Companies managing millions of serial numbers or proprietary BOMs can host their own internal database instance using the included `init-db.js` schema.
  - Free self-hosting under **GNU AGPLv3** (commercial license available for proprietary OEM/SaaS embedding — see [`COMMERCIAL-LICENSE.md`](../COMMERCIAL-LICENSE.md)).
  - Can be hosted on Neon Serverless, Amazon RDS, Supabase, self-hosted Docker PostgreSQL, or embedded SQLite.
- **Autonomous Agent Insertion (MCP)**:
  - Robotic assembly lines, automated laser-engravers, and AI subagents can populate the company's datalake in real time using the native Model Context Protocol (MCP) tool `vision_register_mapping` or REST endpoint `POST /api/mappings`.

---

### Pillar 4: Federated GS1 Digital Link (Eliminating Central Datalakes)
- **The Long-Term Open Vision**:
  - Manufacturers are transitioning to 2D QR codes containing standard open GS1 Digital Links:
    `https://id.brand.com/01/{gtin}/21/{serial}`
  - When a GS1 Digital Link is scanned, **no intermediary database is needed at all**: the URI itself contains the authoritative manufacturer domain and identity qualifiers.
  - Our open-source engine parses and validates these URIs on-device in under 2 milliseconds.

---

## ⚖️ Summary: Open Source vs. Proprietary Silos

| Feature | Proprietary Cloud | `my.product-passports.eu` Open Source |
|---|---|---|
| **Data Ownership** | Vendor owns your scans & mappings | User / Enterprise owns their data |
| **Offline Operation** | Fails without internet connection | 100% functional on local device |
| **Server Requirement** | Mandatory monthly cloud SaaS fees | Zero servers required (Edge & Git mode) |
| **Catalog Growth** | Closed behind vendor paywall | Open PRs on GitHub + Local backup |
| **ESPR Compliance** | High risk of single-vendor violation | 100% compliant with open access mandates |
