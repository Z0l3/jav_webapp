require('dotenv').config();
const express = require('express');
const app = express();
const port = 3000;

const cors = require('cors');
app.use(cors());
app.use(express.json());

// Import routes
const authRoutes = require('./routes/auth');
app.use('/api/auth', authRoutes);

const userRoutes = require('./routes/users');
app.use('/api/users', userRoutes);

const projectRoutes = require('./routes/projects');
app.use('/api/projects', projectRoutes);

const inventoryRoutes = require('./routes/inventory');
app.use('/api/inventory', inventoryRoutes);

const customerRoutes = require('./routes/customers');
app.use('/api/customers', customerRoutes);

const componentRoutes = require('./routes/components');
app.use('/api/components', componentRoutes);

const purchaseRoutes = require('./routes/purchases');
app.use('/api/purchases', purchaseRoutes);

const dashboardRoutes = require('./routes/dashboard');
app.use('/api/dashboard', dashboardRoutes);

// Import middleware
const { auth, authorize } = require('./middleware/authMiddleware');

// Basic route
app.get('/', (req, res) => {
    res.send('Hello from the backend!');
});

// Protected route example
app.get('/api/admin', auth, authorize('admin'), (req, res) => {
    res.json({ message: 'Welcome, Admin!', user: req.user });
});

// Start the server
app.listen(port, () => {
    console.log(`Backend server listening at http://localhost:${port}`);
});