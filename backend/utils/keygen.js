const { v4: uuidv4 } = require('uuid');

/**
 * Generate a license key in format: XXXXX-XXXXX-XXXXX-XXXXX-XXXXX
 * Using UUID v4 with prefix/suffix modification
 */
function generateLicenseKey() {
  const uuid = uuidv4().replace(/-/g, '').toUpperCase();
  // Format as XXXXX-XXXXX-XXXXX-XXXXX-XXXXX (25 characters total)
  return [
    uuid.slice(0, 5),
    uuid.slice(5, 10),
    uuid.slice(10, 15),
    uuid.slice(15, 20),
    uuid.slice(20, 25)
  ].join('-');
}

/**
 * Calculate expiry date based on duration
 * @param {string} duration - Daily, Weekly, Monthly, Quarterly, Yearly
 * @returns {Date} Expiry date
 */
function calculateExpiry(duration) {
  const now = new Date();
  switch (duration) {
    case 'Daily':
      now.setDate(now.getDate() + 1);
      break;
    case 'Weekly':
      now.setDate(now.getDate() + 7);
      break;
    case 'Monthly':
      now.setDate(now.getDate() + 30);
      break;
    case 'Quarterly':
      now.setDate(now.getDate() + 90);
      break;
    case 'Yearly':
      now.setDate(now.getDate() + 365);
      break;
    default:
      now.setDate(now.getDate() + 30); // Default to monthly
  }
  return now.toISOString();
}

module.exports = { generateLicenseKey, calculateExpiry };