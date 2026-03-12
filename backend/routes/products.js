const express = require('express');
const supabase = require('../config/supabase');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');

const router = express.Router();

// GET /api/products — pubblico, con sconti attivi
router.get('/', async (req, res) => {
  try {
    const { category, search, sort } = req.query;

    let query = supabase.from('products').select('*');

    if (category) {
      query = query.eq('category', category);
    }
    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    const { data: products, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;

    // Fetch active discounts
    const today = new Date().toISOString().split('T')[0];
    const { data: discounts } = await supabase
      .from('discounts')
      .select('*')
      .lte('start_date', today)
      .gte('end_date', today);

    const discountMap = {};
    if (discounts) {
      for (const d of discounts) {
        discountMap[d.product_id] = d;
      }
    }

    let result = products.map(p => {
      const discount = discountMap[p.id];
      return {
        ...p,
        discount: discount ? { percentage: discount.percentage, id: discount.id } : null,
        discounted_price: discount
          ? +(p.price * (1 - discount.percentage / 100)).toFixed(2)
          : null
      };
    });

    // Sort
    if (sort === 'price_asc') {
      result.sort((a, b) => (a.discounted_price || a.price) - (b.discounted_price || b.price));
    } else if (sort === 'price_desc') {
      result.sort((a, b) => (b.discounted_price || b.price) - (a.discounted_price || a.price));
    }

    res.json(result);
  } catch (err) {
    console.error('GET /products error:', err.message);
    res.status(500).json({ error: 'Errore nel recupero dei prodotti' });
  }
});

// GET /api/products/categories — lista categorie
router.get('/categories', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('category');
    if (error) throw error;

    const categories = [...new Set(data.map(p => p.category).filter(Boolean))];
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: 'Errore nel recupero delle categorie' });
  }
});

// GET /api/products/:id — singolo prodotto
router.get('/:id', async (req, res) => {
  try {
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !product) {
      return res.status(404).json({ error: 'Prodotto non trovato' });
    }

    const today = new Date().toISOString().split('T')[0];
    const { data: discounts } = await supabase
      .from('discounts')
      .select('*')
      .eq('product_id', product.id)
      .lte('start_date', today)
      .gte('end_date', today)
      .limit(1);

    const discount = discounts && discounts[0];
    res.json({
      ...product,
      discount: discount ? { percentage: discount.percentage, id: discount.id } : null,
      discounted_price: discount
        ? +(product.price * (1 - discount.percentage / 100)).toFixed(2)
        : null
    });
  } catch (err) {
    res.status(500).json({ error: 'Errore nel recupero del prodotto' });
  }
});

// POST /api/products — admin only
router.post('/', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { name, description, price, image_url, category } = req.body;

    if (!name || !price) {
      return res.status(400).json({ error: 'Nome e prezzo sono obbligatori' });
    }

    const { data, error } = await supabase
      .from('products')
      .insert({ name, description, price: parseFloat(price), image_url, category })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error('POST /products error:', err.message);
    res.status(500).json({ error: 'Errore nella creazione del prodotto' });
  }
});

// PUT /api/products/:id — admin only
router.put('/:id', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { name, description, price, image_url, category } = req.body;

    const updates = {};
    if (name !== undefined) updates.name = name;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) updates.price = parseFloat(price);
    if (image_url !== undefined) updates.image_url = image_url;
    if (category !== undefined) updates.category = category;

    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Errore nell\'aggiornamento del prodotto' });
  }
});

// DELETE /api/products/:id — admin only
router.delete('/:id', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ message: 'Prodotto eliminato con successo' });
  } catch (err) {
    res.status(500).json({ error: 'Errore nell\'eliminazione del prodotto' });
  }
});

module.exports = router;
