const express = require('express');
const supabase = require('../config/supabase');
const authenticate = require('../middleware/authenticate');
const authorizeAdmin = require('../middleware/authorizeAdmin');

const router = express.Router();

// POST /api/orders — utente autenticato crea un ordine
router.post('/', authenticate, async (req, res) => {
  try {
    const { items } = req.body; // [{ product_id, quantity }]

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Il carrello è vuoto' });
    }

    // Fetch product prices server-side (mai fidarsi del client)
    const productIds = items.map(i => i.product_id);
    const { data: products, error: pErr } = await supabase
      .from('products')
      .select('id, price')
      .in('id', productIds);

    if (pErr) throw pErr;

    const priceMap = {};
    for (const p of products) {
      priceMap[p.id] = p.price;
    }

    // Fetch active discounts for these products
    const today = new Date().toISOString().split('T')[0];
    const { data: discounts } = await supabase
      .from('discounts')
      .select('product_id, percentage')
      .in('product_id', productIds)
      .lte('start_date', today)
      .gte('end_date', today);

    const discountMap = {};
    if (discounts) {
      for (const d of discounts) {
        discountMap[d.product_id] = d.percentage;
      }
    }

    // Build order items with server-side prices
    let total = 0;
    const orderItems = [];

    for (const item of items) {
      const basePrice = priceMap[item.product_id];
      if (basePrice === undefined) {
        return res.status(400).json({ error: `Prodotto ${item.product_id} non trovato` });
      }

      const discountPct = discountMap[item.product_id];
      const finalPrice = discountPct
        ? +(basePrice * (1 - discountPct / 100)).toFixed(2)
        : basePrice;

      const qty = Math.max(1, parseInt(item.quantity) || 1);
      total += finalPrice * qty;

      orderItems.push({
        product_id: item.product_id,
        quantity: qty,
        price_at_purchase: finalPrice
      });
    }

    total = +total.toFixed(2);

    // Create order
    const { data: order, error: oErr } = await supabase
      .from('orders')
      .insert({ user_id: req.user.id, total, status: 'In elaborazione' })
      .select()
      .single();

    if (oErr) throw oErr;

    // Create order items
    const itemsWithOrder = orderItems.map(item => ({
      ...item,
      order_id: order.id
    }));

    const { error: iErr } = await supabase
      .from('order_items')
      .insert(itemsWithOrder);

    if (iErr) throw iErr;

    res.status(201).json({ ...order, items: itemsWithOrder });
  } catch (err) {
    console.error('POST /orders error:', err.message);
    res.status(500).json({ error: 'Errore nella creazione dell\'ordine' });
  }
});

// GET /api/orders/my — ordini dell'utente loggato
router.get('/my', authenticate, async (req, res) => {
  try {
    const { data: orders, error } = await supabase
      .from('orders')
      .select('*, order_items(*, products(id, name, image_url, price))')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Errore nel recupero degli ordini' });
  }
});

// GET /api/orders/all — admin: tutti gli ordini
router.get('/all', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { data: orders, error } = await supabase
      .from('orders')
      .select('*, users(id, name, email), order_items(*, products(id, name, image_url))')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Errore nel recupero degli ordini' });
  }
});

// PUT /api/orders/:id/status — admin: aggiorna stato ordine
router.put('/:id/status', authenticate, authorizeAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['In elaborazione', 'Spedito', 'Consegnato', 'Annullato'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Stato non valido', validStatuses });
    }

    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Errore nell\'aggiornamento dello stato' });
  }
});

module.exports = router;
