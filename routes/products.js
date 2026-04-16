/**
 * ROUTE /api/products
 * CRUD complet pour les produits (admin) + lecture publique (client)
 */

const express = require('express');
const router = express.Router();
const db = require('../database');

// GET /api/products — tous les produits disponibles (client)
router.get('/', (req, res) => {
  const { category } = req.query;
  let query = 'SELECT * FROM products WHERE available = 1';
  const params = [];

  if (category) {
    query += ' AND category = ?';
    params.push(category);
  }
  query += ' ORDER BY category, name';

  const products = db.prepare(query).all(...params);
  res.json(products);
});

// GET /api/products/all — tous les produits (admin, inclut désactivés)
router.get('/all', (req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY category, name').all();
  res.json(products);
});

// POST /api/products — créer un produit (admin)
router.post('/', (req, res) => {
  const { name, description, price, category, stock, image_emoji } = req.body;
  if (!name || !price || !category) {
    return res.status(400).json({ error: 'name, price et category sont requis' });
  }
  const result = db.prepare(`
    INSERT INTO products (name, description, price, category, stock, image_emoji)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, description || '', price, category, stock ?? 99, image_emoji || '🍞');

  res.status(201).json({ id: result.lastInsertRowid, message: 'Produit créé' });
});

// PUT /api/products/:id — modifier un produit (admin)
router.put('/:id', (req, res) => {
  const { name, description, price, category, stock, available, image_emoji } = req.body;
  db.prepare(`
    UPDATE products
    SET name=?, description=?, price=?, category=?, stock=?, available=?, image_emoji=?
    WHERE id=?
  `).run(name, description, price, category, stock, available ? 1 : 0, image_emoji, req.params.id);

  res.json({ message: 'Produit mis à jour' });
});

// DELETE /api/products/:id — supprimer un produit (admin)
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ message: 'Produit supprimé' });
});

module.exports = router;
