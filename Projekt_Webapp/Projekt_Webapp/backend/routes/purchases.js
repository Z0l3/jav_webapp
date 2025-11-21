const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/authMiddleware');

// Get all purchases
router.get('/', auth, async (req, res) => {
    try {
        const [purchases] = await pool.execute(
            `SELECT 
                p.purchase_id,
                c.name as component_name,
                p.quantity_ordered,
                p.unit_price,
                u.username as ordered_by_user,
                p.ordered_at,
                p.received_at
             FROM Purchases p
             JOIN Components c ON p.component_id = c.component_id
             JOIN Users u ON p.ordered_by = u.user_id
             ORDER BY p.ordered_at DESC`
        );
        res.json(purchases);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create a new purchase
router.post('/', auth, async (req, res) => {
    const { component_id, quantity_ordered, unit_price } = req.body;
    const ordered_by = req.user.userId;

    if (!component_id || !quantity_ordered) {
        return res.status(400).json({ message: 'Az alkatrész ID és a rendelt mennyiség megadása kötelező' });
    }

    try {
        const [result] = await pool.execute(
            'INSERT INTO Purchases (component_id, quantity_ordered, unit_price, ordered_by) VALUES (?, ?, ?, ?)',
            [component_id, quantity_ordered, unit_price, ordered_by]
        );
        res.status(201).json({ message: 'Beszerzés sikeresen rögzítve', purchaseId: result.insertId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
