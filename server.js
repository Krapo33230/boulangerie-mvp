/**
 * SERVEUR PRINCIPAL - Boulangerie MVP
 * Point d'entrée de l'application Express
 */

const express = require('express');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── Routes API ───────────────────────────────────────────────────────────────
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));
app.use('/api/slots',    require('./routes/slots'));

// ─── Pages HTML ───────────────────────────────────────────────────────────────
// Client
app.get('/',          (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/menu',      (req, res) => res.sendFile(path.join(__dirname, 'public', 'menu.html')));
app.get('/cart',      (req, res) => res.sendFile(path.join(__dirname, 'public', 'cart.html')));
app.get('/confirm',   (req, res) => res.sendFile(path.join(__dirname, 'public', 'confirm.html')));

// Admin
app.get('/admin',         (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));
app.get('/admin/orders',  (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin-orders.html')));

// ─── Démarrage ────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🥖 Boulangerie MVP démarré !`);
  console.log(`   Client  → http://localhost:${PORT}`);
  console.log(`   Admin   → http://localhost:${PORT}/admin\n`);
});
