const express = require('express');
const supabase = require('../config/supabase');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');

const router = express.Router();

// GET /api/discounts — tutti gli sconti attivi con dettagli prodotto
router.get('/', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('discounts')
      .select('*, products(id, name, price, image_url)')
      .lte('start_date', today)
      .gte('end_date', today);

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Errore nel recupero degli sconti' });
  }
});

// GET /api/discounts/all — admin: tutti gli sconti (anche scaduti)
router.get('/all', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('discounts')
      .select('*, products(id, name, price)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Errore nel recupero degli sconti' });
  }
});

// POST /api/discounts — admin only
router.post('/', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { product_id, percentage, start_date, end_date } = req.body;

    if (!product_id || !percentage || !start_date || !end_date) {
      return res.status(400).json({ error: 'Tutti i campi sono obbligatori' });
    }
    if (percentage < 1 || percentage > 99) {
      return res.status(400).json({ error: 'La percentuale deve essere tra 1 e 99' });
    }

    const { data, error } = await supabase
      .from('discounts')
      .insert({ product_id, percentage: parseInt(percentage), start_date, end_date })
      .select('*, products(id, name, price)')
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error('POST /discounts error:', err.message);
    res.status(500).json({ error: 'Errore nella creazione dello sconto' });
  }
});

// DELETE /api/discounts/:id — admin only
router.delete('/:id', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { error } = await supabase
      .from('discounts')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ message: 'Sconto eliminato con successo' });
  } catch (err) {
    res.status(500).json({ error: 'Errore nell\'eliminazione dello sconto' });
  }
});

module.exports = router;
