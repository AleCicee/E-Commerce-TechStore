const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);

async function setup() {
  console.log('=== SETUP SUPABASE ===\n');

  // Execute SQL to create tables
  const sql = `
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
      created_at TIMESTAMPTZ DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS products (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      name TEXT NOT NULL,
      description TEXT,
      price NUMERIC(10,2) NOT NULL,
      category TEXT,
      image_url TEXT,
      created_at TIMESTAMPTZ DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS discounts (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      product_id UUID REFERENCES products(id) ON DELETE CASCADE,
      percentage INTEGER NOT NULL CHECK (percentage BETWEEN 1 AND 99),
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      created_at TIMESTAMPTZ DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS orders (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      user_id UUID REFERENCES users(id),
      total NUMERIC(10,2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'In elaborazione'
        CHECK (status IN ('In elaborazione', 'Spedito', 'Consegnato', 'Annullato')),
      created_at TIMESTAMPTZ DEFAULT now()
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
      order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
      product_id UUID REFERENCES products(id),
      quantity INTEGER NOT NULL,
      price_at_purchase NUMERIC(10,2) NOT NULL
    );
  `;

  let rpcError = true;
  try {
    const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
    if (!error) rpcError = false;
  } catch (e) {
    rpcError = true;
  }
  
  if (rpcError) {
    // If RPC doesn't work, use the REST API to run SQL
    console.log('Attempting table creation via direct SQL...');
    
    const response = await fetch(`${process.env.SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': process.env.SUPABASE_SERVICE_KEY,
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_KEY}`
      },
      body: JSON.stringify({ sql_query: sql })
    });

    if (!response.ok) {
      console.log('\n⚠️  Non è possibile eseguire SQL via API.');
      console.log('Per favore esegui manualmente le query SQL nell\'Editor SQL di Supabase:');
      console.log('1. Vai su https://app.supabase.com → il tuo progetto');
      console.log('2. Menu laterale → SQL Editor');
      console.log('3. Incolla e esegui lo script SQL dal README.md\n');
      console.log('Dopo aver creato le tabelle, riesegui questo script.\n');
      
      // Try to verify if tables already exist
      const { data: testData, error: testError } = await supabase.from('users').select('id').limit(1);
      if (!testError) {
        console.log('✅ La tabella "users" esiste già! Procedo con la verifica...\n');
        await verifyTables();
        return;
      } else {
        console.log('❌ Le tabelle non esistono ancora. Creale manualmente.\n');
        process.exit(1);
      }
    } else {
      console.log('✅ Tabelle create con successo!\n');
    }
  } else {
    console.log('✅ Tabelle create con successo!\n');
  }

  await verifyTables();
}

async function verifyTables() {
  const tables = ['users', 'products', 'discounts', 'orders', 'order_items'];
  
  for (const table of tables) {
    const { error } = await supabase.from(table).select('id').limit(1);
    if (error) {
      console.log(`❌ Tabella "${table}": ERRORE - ${error.message}`);
    } else {
      console.log(`✅ Tabella "${table}": OK`);
    }
  }

  // Try to create storage bucket
  console.log('\n--- Storage Bucket ---');
  const { error: bucketError } = await supabase.storage.createBucket('product-images', {
    public: true,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    fileSizeLimit: 5 * 1024 * 1024
  });

  if (bucketError) {
    if (bucketError.message && bucketError.message.includes('already exists')) {
      console.log('✅ Bucket "product-images": già esistente');
    } else {
      console.log(`⚠️  Bucket "product-images": ${bucketError.message}`);
      console.log('   Crealo manualmente: Supabase → Storage → New Bucket → "product-images" → Public');
    }
  } else {
    console.log('✅ Bucket "product-images": creato');
  }

  console.log('\n=== SETUP COMPLETATO ===\n');
}

setup().catch(console.error);
