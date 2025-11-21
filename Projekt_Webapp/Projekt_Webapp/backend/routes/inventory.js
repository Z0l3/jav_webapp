const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/authMiddleware');

// Get all inventory items
router.get('/', auth, async (req, res) => {
    try {
        const searchTerm = req.query.search;
        let query = `
            SELECT 
                i.inventory_id,
                c.name as component_name,
                s.shelf_code,
                i.quantity
            FROM Inventory i
            JOIN Components c ON i.component_id = c.component_id
            JOIN Shelves s ON i.shelf_id = s.shelf_id
        `;
        const queryParams = [];

        if (searchTerm) {
            query += ` WHERE c.name LIKE ?`;
            queryParams.push(`%${searchTerm}%`);
        }

        query += ` ORDER BY s.shelf_code, c.name`;

        const [inventory] = await pool.execute(query, queryParams);
        res.json(inventory);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update inventory quantity
router.put('/:id', auth, async (req, res) => {
    const { id } = req.params; // inventory_id
    const { quantity } = req.body;

    if (typeof quantity !== 'number' || quantity < 0) {
        return res.status(400).json({ message: 'Érvénytelen mennyiség. Számnak kell lennie és nem lehet negatív.' });
    }

    try {
        const [result] = await pool.execute(
            'UPDATE Inventory SET quantity = ? WHERE inventory_id = ?',
            [quantity, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Készlet elem nem található' });
        }

        res.json({ message: 'Készlet mennyiség sikeresen frissítve' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete an inventory item
router.delete('/:id', auth, async (req, res) => {
    const { id } = req.params; // inventory_id

    try {
        const [result] = await pool.execute(
            'DELETE FROM Inventory WHERE inventory_id = ?',
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Készlet elem nem található' });
        }

        res.json({ message: 'Készlet elem sikeresen törölve' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
