# 🥖 Boulangerie MVP — Guide de démarrage

## Installation en 3 commandes

```bash
# 1. Aller dans le dossier
cd boulangerie

# 2. Installer les dépendances (Node.js requis)
npm install

# 3. Lancer le serveur
npm start
```

Ouvrez ensuite http://localhost:3000 dans votre navigateur.

---

## Accès

| Interface | URL |
|-----------|-----|
| 🛒 Client (commande) | http://localhost:3000 |
| 📦 Admin produits    | http://localhost:3000/admin |
| 📋 Admin commandes   | http://localhost:3000/admin/orders |

---

## Structure du projet

```
boulangerie/
│
├── server.js          ← Point d'entrée (Express)
├── database.js        ← Base SQLite + données de démo
├── package.json       ← Dépendances
│
├── routes/
│   ├── products.js    ← API produits (CRUD)
│   ├── orders.js      ← API commandes
│   └── slots.js       ← API créneaux horaires
│
├── public/            ← Fichiers envoyés au navigateur
│   ├── index.html     ← Page d'accueil client
│   ├── menu.html      ← Menu avec catégories
│   ├── cart.html      ← Panier + paiement simulé
│   ├── confirm.html   ← Confirmation de commande
│   ├── admin.html     ← Admin : gestion produits
│   ├── admin-orders.html ← Admin : gestion commandes
│   ├── css/
│   │   └── style.css  ← Tous les styles
│   └── js/
│       └── cart.js    ← Logique panier (localStorage)
│
└── data/
    └── boulangerie.db ← Base SQLite (créée automatiquement)
```

---

## Fonctionnalités incluses

### Côté client
- ✅ Page d'accueil avec bouton Commander
- ✅ Menu par catégories (Menus, Sandwichs, Desserts, Boissons, Invendus)
- ✅ Ajout/retrait du panier (compteur inline)
- ✅ Panier avec récapitulatif et suppression d'articles
- ✅ Créneaux de retrait toutes les 15 min (11h-14h30)
- ✅ Paiement simulé (aucune transaction réelle)
- ✅ Page de confirmation avec numéro de commande

### Côté admin
- ✅ Ajouter / modifier / supprimer des produits
- ✅ Gérer les stocks (modification directe)
- ✅ Activer / désactiver des produits
- ✅ Voir toutes les commandes avec filtres
- ✅ Changer le statut : En attente → Prête → Terminée
- ✅ Stats du jour (nb commandes, CA)
- ✅ Auto-refresh toutes les 30 secondes

### Automatismes
- ✅ Désactivation automatique si stock = 0
- ✅ Créneaux passés masqués (délai 20 min)
- ✅ Vérification du stock avant validation commande

---

## Passer en production

1. **Paiement réel** : Intégrez Stripe (https://stripe.com)
   - Remplacez le bloc "paiement simulé" dans `cart.html`
   - Ajoutez `stripe` dans les dépendances

2. **Déploiement** : Railway.app ou Render.com (gratuit, 5 min)

3. **QR Code** : Générez un QR code pointant vers votre URL
   - https://www.qr-code-generator.com/

4. **Notifications** : Ajoutez un email ou SMS quand une commande arrive
   - Service recommandé : Resend (email) ou Twilio (SMS)

---

## Prérequis

- Node.js v18 ou supérieur (https://nodejs.org)
- npm (inclus avec Node.js)
