const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./db/init');
const { authMiddleware } = require('./middleware/auth');

// Routes
const adminRoutes = require('./routes/admin');
const userRoutes = require('./routes/users');
const licenseRoutes = require('./routes/licenses');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Public routes (no auth required)
app.use('/api/admin', adminRoutes);

// Protected routes (auth required)
app.use('/api/admin/users', authMiddleware, userRoutes);
app.use('/api/admin/licenses', authMiddleware, licenseRoutes);

// Serve login.html for /login route
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

// Serve index.html for root
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start server
async function startServer() {
  try {
    await initDatabase();
    console.log('Database initialized successfully');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Kairo.dev License Admin Panel server running on port ${PORT}`);
      console.log(`Default admin credentials: admin / admin123`);
      console.log(`Database initialized at: ${path.join(__dirname, '../database/kairo.db')}`);
    });
  } catch (err) {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  }
}

startServer();

module.exports = app;