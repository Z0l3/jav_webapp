const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/authMiddleware');

// Get all customers
router.get('/', auth, async (req, res) => {
    try {
        const [customers] = await pool.execute('SELECT * FROM Customers ORDER BY name');
        res.json(customers);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Create a new customer
router.post('/', auth, async (req, res) => {
    const { name, email, phone, address } = req.body;
    const created_by = req.user.userId; // Get user ID from auth token

    if (!name) {
        return res.status(400).json({ message: 'A név megadása kötelező' });
    }

    try {
        const [result] = await pool.execute(
            'INSERT INTO Customers (name, email, phone, address, created_by) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone, address, created_by]
        );
        res.status(201).json({ message: 'Ügyfél sikeresen létrehozva', customerId: result.insertId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
