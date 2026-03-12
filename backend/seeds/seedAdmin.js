require('dotenv').config();
const bcrypt = require('bcrypt');
const supabase = require('../config/supabase');

async function seedAdmin() {
  const users = [
    { email: 'admin@test.com', password: 'admin123', name: 'Admin', role: 'admin' },
    { email: 'user@test.com', password: 'user123', name: 'Mario Rossi', role: 'user' }
  ];

  for (const u of users) {
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .eq('email', u.email)
      .single();

    if (existing) {
      console.log(`✓ ${u.email} già esistente, skip`);
      continue;
    }

    const passwordHash = await bcrypt.hash(u.password, 10);
    const { error } = await supabase
      .from('users')
      .insert({ email: u.email, password: passwordHash, name: u.name, role: u.role });

    if (error) {
      console.error(`✗ Errore creazione ${u.email}:`, error.message);
    } else {
      console.log(`✓ ${u.email} creato con successo (${u.role})`);
    }
  }

  console.log('\nSeed utenti completato!');
}

seedAdmin().catch(console.error);
