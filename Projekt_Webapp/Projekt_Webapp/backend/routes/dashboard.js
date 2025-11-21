const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { auth } = require('../middleware/authMiddleware');

// Get dashboard statistics
router.get('/', auth, async (req, res) => {
    try {
        // Using Promise.all to run queries in parallel for efficiency
        const [activeProjectsResult] = await pool.execute(
            "SELECT COUNT(*) as count FROM Projects WHERE status NOT IN ('Completed', 'Failed')"
        );
        const [lowStockResult] = await pool.execute(
            "SELECT COUNT(*) as count FROM Inventory WHERE quantity < 10"
        );
        const [totalCustomersResult] = await pool.execute(
            "SELECT COUNT(*) as count FROM Customers"
        );

        const stats = {
            activeProjects: activeProjectsResult[0].count,
            lowStockItems: lowStockResult[0].count,
            totalCustomers: totalCustomersResult[0].count,
        };

        res.json(stats);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
