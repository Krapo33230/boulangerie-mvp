/**
 * CART.JS — Gestion du panier via localStorage
 * Utilisé par toutes les pages clientes
 */

const Cart = {
  // Lire le panier depuis localStorage
  get() {
    try { return JSON.parse(localStorage.getItem('boulangerieCart') || '[]'); }
    catch { return []; }
  },

  // Sauvegarder le panier
  save(items) {
    localStorage.setItem('boulangerieCart', JSON.stringify(items));
    this.updateBadge();
  },

  // Ajouter ou incrémenter un article
  add(product) {
    const items = this.get();
    const existing = items.find(i => i.id === product.id);
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({ id: product.id, name: product.name, price: product.price, qty: 1, emoji: product.image_emoji });
    }
    this.save(items);
  },

  // Modifier la quantité (0 = supprimer)
  setQty(id, qty) {
    let items = this.get();
    if (qty <= 0) {
      items = items.filter(i => i.id !== id);
    } else {
      const item = items.find(i => i.id === id);
      if (item) item.qty = qty;
    }
    this.save(items);
  },

  // Supprimer un article
  remove(id) { this.setQty(id, 0); },

  // Vider le panier
  clear() { localStorage.removeItem('boulangerieCart'); this.updateBadge(); },

  // Compter les articles
  count() { return this.get().reduce((sum, i) => sum + i.qty, 0); },

  // Total
  total() { return this.get().reduce((sum, i) => sum + i.price * i.qty, 0); },

  // Mettre à jour le badge dans le header
  updateBadge() {
    const badge = document.getElementById('cart-count');
    if (badge) {
      const count = this.count();
      badge.textContent = count > 0 ? `🛒 ${count}` : '🛒';
    }
  }
};

// Afficher une notification toast
function showToast(msg, type = '') {
  let t = document.querySelector('.toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = `toast ${type} show`;
  setTimeout(() => t.classList.remove('show'), 2200);
}
