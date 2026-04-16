/**
 * ROUTE /api/slots
 * Génère les créneaux de retrait disponibles (toutes les 15 min)
 */

const express = require('express');
const router = express.Router();

// GET /api/slots — créneaux du jour disponibles
router.get('/', (req, res) => {
  const slots = [];
  const now = new Date();
  const currentHour = now.getHours();
  const currentMin = now.getMinutes();

  // Plage horaire : 11h00 → 14h30
  for (let h = 11; h <= 14; h++) {
    for (let m = 0; m < 60; m += 15) {
      if (h === 14 && m > 30) break; // Stop à 14h30

      // Ne propose pas les créneaux déjà passés (+ 20 min de délai minimum)
      const slotTotal = h * 60 + m;
      const nowTotal  = currentHour * 60 + currentMin + 20;
      if (slotTotal <= nowTotal) continue;

      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
    }
  }

  // Si plus de créneaux aujourd'hui, renvoyer message
  if (slots.length === 0) {
    return res.json({ slots: [], message: 'Plus de créneaux disponibles aujourd\'hui' });
  }

  res.json({ slots });
});

module.exports = router;
