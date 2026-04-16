/**
 * ROUTE /api/orders
 * Création et gestion des commandes
 */

const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../database');

// GET /api/orders — toutes les commandes (admin)
router.get('/', (req, res) => {
  const orders = db.prepare(`
    SELECT * FROM orders ORDER BY created_at DESC
  `).all();

  // Parse le JSON des articles pour chaque commande
  const parsed = orders.map(o => ({ ...o, items: JSON.parse(o.items_json) }));
  res.json(parsed);
});

// GET /api/orders/:id — une commande (confirmation client)
router.get('/:id', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Commande introuvable' });
  res.json({ ...order, items: JSON.parse(order.items_json) });
});

// POST /api/orders — créer une commande
router.post('/', (req, res) => {
  const { customer_name, slot, items } = req.body;

  if (!customer_name || !slot || !items || items.length === 0) {
    return res.status(400).json({ error: 'Données manquantes' });
  }

  // Vérifie le stock et calcule le total
  const checkStock = db.prepare('SELECT * FROM products WHERE id = ? AND available = 1');
  let total = 0;
  const enrichedItems = [];

  for (const item of items) {
    const product = checkStock.get(item.id);
    if (!product) return res.status(400).json({ error: `Produit ${item.id} indisponible` });
    if (product.stock < item.qty) {
      return res.status(400).json({ error: `Stock insuffisant pour "${product.name}"` });
    }
    total += product.price * item.qty;
    enrichedItems.push({ id: product.id, name: product.name, price: product.price, qty: item.qty, emoji: product.image_emoji });
  }

  // Transaction : créer commande + décrémenter stocks
  const orderId = uuidv4().substring(0, 8).toUpperCase(); // ex: "A3F7B2C1"

  const createOrder = db.transaction(() => {
    db.prepare(`
      INSERT INTO orders (id, customer_name, slot, total, items_json)
      VALUES (?, ?, ?, ?, ?)
    `).run(orderId, customer_name, slot, Math.round(total * 100) / 100, JSON.stringify(enrichedItems));

    for (const item of items) {
      db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(item.qty, item.id);
      // Désactive automatiquement si stock = 0
      db.prepare('UPDATE products SET available = 0 WHERE id = ? AND stock <= 0').run(item.id);
    }
  });

  createOrder();
  res.status(201).json({ id: orderId, total: Math.round(total * 100) / 100, message: 'Commande créée' });
});

// PATCH /api/orders/:id/status — changer le statut (admin)
router.patch('/:id/status', (req, res) => {
  const { status } = req.body;
  const valid = ['pending', 'ready', 'done'];
  if (!valid.includes(status)) return res.status(400).json({ error: 'Statut invalide' });

  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ message: 'Statut mis à jour' });
});

module.exports = router;
