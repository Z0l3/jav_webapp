const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/authMiddleware');

// Get all projects
router.get('/', auth, async (req, res) => {
    try {
        const [projects] = await pool.execute(
            `SELECT p.*, c.name as customer_name 
             FROM Projects p 
             LEFT JOIN Customers c ON p.customer_id = c.customer_id`
        );
        res.json(projects);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update project status
router.put('/:id/status', auth, async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    const validStatuses = ['New', 'Draft', 'Wait', 'Scheduled', 'InProgress', 'Completed', 'Failed'];
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ message: 'Érvénytelen státusz' });
    }

    try {
        const [result] = await pool.execute(
            'UPDATE Projects SET status = ? WHERE project_id = ?',
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Projekt nem található' });
        }

        res.json({ message: 'Projekt státusz sikeresen frissítve' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
