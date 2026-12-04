import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';

dotenv.config();

async function initDB() {
  if (!process.env.DATABASE_URL) {
    console.error("❌ ERROR: No DATABASE_URL found in .env file.");
    process.exit(1);
  }

  const sql = neon(process.env.DATABASE_URL);

  console.log("⏳ Initializing Edge Data Lake schema in PostgreSQL / Neon...");

  try {
    // Enable pg_trgm for fuzzy trigram similarity matching on AI_INFERENCE visual descriptors
    await sql`CREATE EXTENSION IF NOT EXISTS pg_trgm;`;
    console.log("✅ Extension 'pg_trgm' enabled!");

    await sql`
      CREATE TABLE IF NOT EXISTS asset_mappings (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          
          -- Sensor Data
          raw_identifier VARCHAR(255) NOT NULL,
          identifier_type VARCHAR(50) NOT NULL,
          
          -- Target Identity
          target_dpp_url VARCHAR(512) NOT NULL,
          
          -- Cached Metadata
          product_name VARCHAR(255),
          brand VARCHAR(255),
          thumbnail_url VARCHAR(512),
          
          -- Trust & Verification
          source VARCHAR(100) DEFAULT 'USER_CROWDSOURCED',
          confidence_score NUMERIC(3, 2) DEFAULT 0.50,
          
          -- Timestamps
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

          UNIQUE(raw_identifier, identifier_type)
      );
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_asset_mappings_type_raw
      ON asset_mappings (identifier_type, raw_identifier);
    `;

    await sql`
      CREATE INDEX IF NOT EXISTS idx_asset_mappings_raw_trgm
      ON asset_mappings USING GIN (raw_identifier gin_trgm_ops);
    `;
    console.log("✅ Schema 'asset_mappings' and indexes created successfully!");
    
    // Seed initial demonstration carriers across all 5 sensor classes
    console.log("⏳ Seeding initial demonstration carrier mappings...");
    await sql`
      INSERT INTO asset_mappings (raw_identifier, identifier_type, target_dpp_url, product_name, brand, source, confidence_score)
      VALUES 
      ('0886111306385', 'GTIN', 'https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802', 'Reolink RLC-810A 4K PoE Camera', 'Reolink', 'COMMUNITY_OPEN_CATALOG', 1.00),
      ('X0029D2DA9', 'ASIN', 'https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802', 'Reolink RLC-810A 4K PoE Camera', 'Reolink', 'COMMUNITY_OPEN_CATALOG', 1.00),
      ('9527000100012', 'SERIAL', 'https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802', 'Reolink RLC-810A (Laser Etched Chassis)', 'Reolink', 'COMMUNITY_OPEN_CATALOG', 0.95),
      ('EC:71:DB:44:A1:02', 'MAC', 'https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802', 'Reolink RLC-810A (PCB Ethernet Interface)', 'Reolink', 'COMMUNITY_OPEN_CATALOG', 0.95),
      ('Reolink | Reolink RLC-810A 4K PoE Camera', 'AI_INFERENCE', 'https://whatt.io/p/reolink-rlc-810a-4k-8mp-poe-se-2802', 'Reolink RLC-810A 4K PoE Camera', 'Reolink', 'COMMUNITY_OPEN_CATALOG', 0.90)
      ON CONFLICT (raw_identifier, identifier_type) DO NOTHING;
    `;
    console.log("✅ Data Lake seeding complete!");
  } catch (err) {
    console.error("❌ Database initialization failed:", err);
  }
}

initDB();
