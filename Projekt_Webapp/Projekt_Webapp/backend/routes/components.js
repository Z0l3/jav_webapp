const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/authMiddleware');

// Get all components
router.get('/', auth, async (req, res) => {
    try {
        const [components] = await pool.execute(
            `SELECT 
                c.component_id,
                c.name,
                cat.name as category_name,
                c.unit_price,
                c.max_per_shelf
             FROM Components c
             LEFT JOIN Categories cat ON c.category_id = cat.category_id
             ORDER BY c.name`
        );
        res.json(components);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create a new component
router.post('/', auth, async (req, res) => {
    const { name, category_id, unit_price, max_per_shelf } = req.body;

    if (!name || !max_per_shelf) {
        return res.status(400).json({ message: 'A név és a max / polc megadása kötelező' });
    }

    try {
        const [result] = await pool.execute(
            'INSERT INTO Components (name, category_id, unit_price, max_per_shelf) VALUES (?, ?, ?, ?)',
            [name, category_id, unit_price, max_per_shelf]
        );
        res.status(201).json({ message: 'Alkatrész sikeresen létrehozva', componentId: result.insertId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
