/**
 * BASE DE DONNÉES - SQLite via better-sqlite3
 * Initialise les tables et insère des produits de démo au premier démarrage
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Crée le dossier data/ s'il n'existe pas (premier démarrage, clone git…)
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const db = new Database(path.join(dataDir, 'boulangerie.db'));

// Active les foreign keys et optimise les performances
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ─── Création des tables ──────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    description TEXT,
    price       REAL NOT NULL,
    category    TEXT NOT NULL,   -- menus | sandwichs | desserts | boissons | invendus
    stock       INTEGER DEFAULT 99,
    available   INTEGER DEFAULT 1,  -- 0 = désactivé
    image_emoji TEXT DEFAULT '🍞',
    created_at  TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id           TEXT PRIMARY KEY,   -- UUID lisible
    customer_name TEXT NOT NULL,
    slot         TEXT NOT NULL,      -- ex: "12:30"
    status       TEXT DEFAULT 'pending',  -- pending | ready | done
    total        REAL NOT NULL,
    items_json   TEXT NOT NULL,      -- JSON stringifié des articles
    created_at   TEXT DEFAULT (datetime('now'))
  );
`);

// ─── Données de démo (insérées une seule fois) ────────────────────────────────
const count = db.prepare('SELECT COUNT(*) as n FROM products').get();
if (count.n === 0) {
  const insert = db.prepare(`
    INSERT INTO products (name, description, price, category, stock, image_emoji)
    VALUES (@name, @description, @price, @category, @stock, @image_emoji)
  `);

  const products = [
    // Menus
    { name: 'Menu Midi Classique',  description: 'Sandwich + boisson + dessert',     price: 8.90,  category: 'menus',     stock: 20, image_emoji: '🥙' },
    { name: 'Menu Végétarien',      description: 'Wrap légumes + jus + fruit',        price: 9.50,  category: 'menus',     stock: 15, image_emoji: '🥗' },
    // Sandwichs
    { name: 'Jambon-Beurre',        description: 'Jambon de Paris, beurre doux',      price: 4.20,  category: 'sandwichs', stock: 30, image_emoji: '🥪' },
    { name: 'Poulet Mayo',          description: 'Poulet rôti, mayonnaise maison',    price: 4.80,  category: 'sandwichs', stock: 25, image_emoji: '🥪' },
    { name: 'Thon Tomate',          description: 'Thon, tomate, cornichons',          price: 4.50,  category: 'sandwichs', stock: 20, image_emoji: '🥪' },
    { name: 'Chèvre Miel',          description: 'Fromage de chèvre, miel, roquette', price: 5.20,  category: 'sandwichs', stock: 15, image_emoji: '🥪' },
    // Desserts
    { name: 'Pain au Chocolat',     description: 'Beurre AOP, chocolat 70%',          price: 1.40,  category: 'desserts',  stock: 40, image_emoji: '🥐' },
    { name: 'Croissant',            description: 'Pur beurre, feuilletage maison',    price: 1.20,  category: 'desserts',  stock: 50, image_emoji: '🥐' },
    { name: 'Madeleine Citron',     description: 'Recette grand-mère',                price: 1.10,  category: 'desserts',  stock: 30, image_emoji: '🍋' },
    { name: 'Tarte Fraise',         description: 'Crème pâtissière, fraises fraîches',price: 3.80,  category: 'desserts',  stock: 10, image_emoji: '🍓' },
    // Boissons
    { name: 'Eau 50cl',             description: 'Eau minérale plate',                price: 0.80,  category: 'boissons',  stock: 99, image_emoji: '💧' },
    { name: 'Jus d\'Orange',        description: 'Pressé maison',                     price: 2.50,  category: 'boissons',  stock: 20, image_emoji: '🍊' },
    { name: 'Café',                 description: 'Expresso, allongé ou noisette',     price: 1.50,  category: 'boissons',  stock: 99, image_emoji: '☕' },
    { name: 'Soda 33cl',            description: 'Cola, limonade ou orange',          price: 1.80,  category: 'boissons',  stock: 40, image_emoji: '🥤' },
    // Invendus (fin de journée, prix réduits)
    { name: 'Baguette du Matin',    description: '⚡ Prix réduit - fin de journée',   price: 0.50,  category: 'invendus',  stock: 5,  image_emoji: '🥖' },
    { name: 'Viennoiserie Mix',     description: '⚡ Assortiment fin de service',     price: 2.00,  category: 'invendus',  stock: 3,  image_emoji: '🧁' },
  ];

  const insertMany = db.transaction((items) => {
    for (const item of items) insert.run(item);
  });
  insertMany(products);
  console.log('📦 Produits de démo insérés');
}

module.exports = db;
