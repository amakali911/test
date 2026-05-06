const express = require('express');
const { getAllUsers, getUserById, deleteUser, searchUsers } = require('../db/init');

const router = express.Router();

// GET /api/admin/users
router.get('/', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = getAllUsers(page, limit);
    res.json(result);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// GET /api/admin/users/search?q=
router.get('/search', (req, res) => {
  try {
    const query = req.query.q || '';
    const users = searchUsers(query);
    res.json({ users, total: users.length });
  } catch (err) {
    console.error('Error searching users:', err);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

// GET /api/admin/users/:id
router.get('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const user = getUserById(id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('Error fetching user:', err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// DELETE /api/admin/users/:id
router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    deleteUser(id);
    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Error deleting user:', err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

module.exports = router;