require('dotenv').config();
const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const supabase = require('../config/supabase');

const products = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'data', 'products.json'), 'utf-8')
);

function downloadImage(url) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    client.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadImage(res.headers.location).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      }
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function seedProducts() {
  console.log(`Seeding ${products.length} prodotti...\n`);

  for (let i = 0; i < products.length; i++) {
    const p = products[i];

    // Check if product already exists
    const { data: existing } = await supabase
      .from('products')
      .select('id')
      .eq('name', p.name)
      .single();

    if (existing) {
      console.log(`[${i + 1}/${products.length}] ✓ "${p.name}" già esistente, skip`);
      continue;
    }

    let imageUrl = p.image;

    // Try to download and upload image to Supabase Storage
    try {
      const buffer = await downloadImage(p.image);
      const ext = '.jpg';
      const fileName = `seed-${Date.now()}-${i}${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from('product-images')
        .upload(fileName, buffer, { contentType: 'image/jpeg', upsert: false });

      if (!uploadErr) {
        const { data: urlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName);
        imageUrl = urlData.publicUrl;
      } else {
        console.log(`  ⚠ Upload fallito per "${p.name}", uso URL originale`);
      }
    } catch {
      console.log(`  ⚠ Download immagine fallito per "${p.name}", uso URL originale`);
    }

    // Insert product
    const { data: inserted, error: insErr } = await supabase
      .from('products')
      .insert({
        name: p.name,
        description: p.description,
        price: p.price,
        image_url: imageUrl,
        category: p.category
      })
      .select('id')
      .single();

    if (insErr) {
      console.error(`[${i + 1}] ✗ Errore inserimento "${p.name}":`, insErr.message);
      continue;
    }

    console.log(`[${i + 1}/${products.length}] ✓ "${p.name}" — €${p.price} — ${p.category}`);

    // Insert discount if applicable
    if (p.discount) {
      const startDate = new Date().toISOString().split('T')[0];
      const endDate = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const { error: dErr } = await supabase
        .from('discounts')
        .insert({
          product_id: inserted.id,
          percentage: p.discount,
          start_date: startDate,
          end_date: endDate
        });

      if (dErr) {
        console.error(`  ⚠ Sconto per "${p.name}" fallito:`, dErr.message);
      } else {
        console.log(`  💰 Sconto ${p.discount}% applicato`);
      }
    }
  }

  console.log('\nSeed prodotti completato!');
}

seedProducts().catch(console.error);
