const express = require('express');
const { getAllLicenses, getLicenseByKey, deleteLicense, searchLicenses, createLicense } = require('../db/init');
const { generateLicenseKey, calculateExpiry } = require('../utils/keygen');

const router = express.Router();

// GET /api/admin/licenses
router.get('/', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const result = getAllLicenses(page, limit);
    res.json(result);
  } catch (err) {
    console.error('Error fetching licenses:', err);
    res.status(500).json({ error: 'Failed to fetch licenses' });
  }
});

// GET /api/admin/licenses/search?q=
router.get('/search', (req, res) => {
  try {
    const query = req.query.q || '';
    const licenses = searchLicenses(query);
    res.json({ licenses, total: licenses.length });
  } catch (err) {
    console.error('Error searching licenses:', err);
    res.status(500).json({ error: 'Failed to search licenses' });
  }
});

// GET /api/admin/licenses/:key
router.get('/:key', (req, res) => {
  try {
    const key = req.params.key;
    const license = getLicenseByKey(key);
    if (!license) {
      return res.status(404).json({ error: 'License not found' });
    }
    res.json(license);
  } catch (err) {
    console.error('Error fetching license:', err);
    res.status(500).json({ error: 'Failed to fetch license' });
  }
});

// DELETE /api/admin/licenses/:key
router.delete('/:key', (req, res) => {
  try {
    const key = req.params.key;
    deleteLicense(key);
    res.json({ message: 'License deleted successfully' });
  } catch (err) {
    console.error('Error deleting license:', err);
    res.status(500).json({ error: 'Failed to delete license' });
  }
});

// POST /api/admin/licenses - Create single license
router.post('/', (req, res) => {
  try {
    const { product, duration } = req.body;
    if (!product || !duration) {
      return res.status(400).json({ error: 'Product and duration are required' });
    }
    const licenseKey = generateLicenseKey();
    const expiresAt = calculateExpiry(duration);
    createLicense(licenseKey, product, duration, expiresAt);
    res.json({ license: { licenseKey, product, duration, expiresAt } });
  } catch (err) {
    console.error('Error creating license:', err);
    res.status(500).json({ error: 'Failed to create license' });
  }
});

// POST /api/admin/licenses/generate - Bulk generate licenses
router.post('/generate', (req, res) => {
  try {
    const { amount, product, duration } = req.body;

    if (!amount || !product || !duration) {
      return res.status(400).json({ error: 'Amount, product, and duration are required' });
    }

    const amountNum = parseInt(amount);
    if (isNaN(amountNum) || amountNum < 1 || amountNum > 100) {
      return res.status(400).json({ error: 'Amount must be between 1 and 100' });
    }

    const validDurations = ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Yearly'];
    if (!validDurations.includes(duration)) {
      return res.status(400).json({ error: 'Invalid duration. Must be Daily, Weekly, Monthly, Quarterly, or Yearly' });
    }

    const expiresAt = calculateExpiry(duration);
    const licenses = [];

    for (let i = 0; i < amountNum; i++) {
      const licenseKey = generateLicenseKey();
      createLicense(licenseKey, product, duration, expiresAt);
      licenses.push({ licenseKey, product, duration, expiresAt });
    }

    res.json({ licenses, count: licenses.length });
  } catch (err) {
    console.error('Error generating licenses:', err);
    res.status(500).json({ error: 'Failed to generate licenses' });
  }
});

module.exports = router;