const initSqlJs = require('sql.js');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../database/kairo.db');

let db = null;

async function initDatabase() {
  const SQL = await initSqlJs();

  // Load existing database or create new one
  try {
    if (fs.existsSync(DB_PATH)) {
      const buffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(buffer);
    } else {
      db = new SQL.Database();
    }
  } catch (err) {
    db = new SQL.Database();
  }

  // Create users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      license_key TEXT,
      hwid TEXT,
      created_at TEXT NOT NULL
    )
  `);

  // Create licenses table
  db.run(`
    CREATE TABLE IF NOT EXISTS licenses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      license_key TEXT UNIQUE NOT NULL,
      product TEXT NOT NULL,
      duration TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    )
  `);

  // Create admin table (for single admin user)
  db.run(`
    CREATE TABLE IF NOT EXISTS admin (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `);

  // Create default admin if not exists
  const adminExists = db.exec("SELECT id FROM admin WHERE username = 'admin'");
  if (adminExists.length === 0) {
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.run("INSERT INTO admin (username, password) VALUES (?, ?)", ['admin', hashedPassword]);
  }

  saveDatabase();
  return db;
}

function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

function getDb() {
  return db;
}

function getAdminByUsername(username) {
  const result = db.exec("SELECT * FROM admin WHERE username = ?", [username]);
  if (result.length === 0 || result[0].values.length === 0) return null;
  const row = result[0].values[0];
  return {
    id: row[0],
    username: row[1],
    password: row[2]
  };
}

function createUser(username, password, licenseKey = null, hwid = null) {
  const hashedPassword = bcrypt.hashSync(password, 10);
  const createdAt = new Date().toISOString();
  db.run(
    'INSERT INTO users (username, password, license_key, hwid, created_at) VALUES (?, ?, ?, ?, ?)',
    [username, hashedPassword, licenseKey, hwid, createdAt]
  );
  saveDatabase();
}

function getAllUsers(page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  const countResult = db.exec('SELECT COUNT(*) as count FROM users');
  const total = countResult[0].values[0][0];

  const result = db.exec(`SELECT id, username, license_key, hwid, created_at FROM users ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`);
  const users = result.length > 0 ? result[0].values.map(row => ({
    id: row[0],
    username: row[1],
    license_key: row[2],
    hwid: row[3],
    created_at: row[4]
  })) : [];

  return { users, total, page, limit, totalPages: Math.ceil(total / limit) };
}

function getUserById(id) {
  const result = db.exec('SELECT id, username, license_key, hwid, created_at FROM users WHERE id = ?', [id]);
  if (result.length === 0 || result[0].values.length === 0) return null;
  const row = result[0].values[0];
  return {
    id: row[0],
    username: row[1],
    license_key: row[2],
    hwid: row[3],
    created_at: row[4]
  };
}

function deleteUser(id) {
  db.run('DELETE FROM users WHERE id = ?', [id]);
  saveDatabase();
}

function searchUsers(query) {
  const searchTerm = `%${query}%`;
  const result = db.exec(
    'SELECT id, username, license_key, hwid, created_at FROM users WHERE username LIKE ? OR license_key LIKE ? OR hwid LIKE ? ORDER BY created_at DESC',
    [searchTerm, searchTerm, searchTerm]
  );
  if (result.length === 0) return [];
  return result[0].values.map(row => ({
    id: row[0],
    username: row[1],
    license_key: row[2],
    hwid: row[3],
    created_at: row[4]
  }));
}

function getAllLicenses(page = 1, limit = 20) {
  const offset = (page - 1) * limit;
  const countResult = db.exec('SELECT COUNT(*) as count FROM licenses');
  const total = countResult[0].values[0][0];

  const result = db.exec(`SELECT * FROM licenses ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`);
  const licenses = result.length > 0 ? result[0].values.map(row => ({
    id: row[0],
    license_key: row[1],
    product: row[2],
    duration: row[3],
    expires_at: row[4],
    used: row[5],
    created_at: row[6]
  })) : [];

  return { licenses, total, page, limit, totalPages: Math.ceil(total / limit) };
}

function getLicenseByKey(key) {
  const result = db.exec('SELECT * FROM licenses WHERE license_key = ?', [key]);
  if (result.length === 0 || result[0].values.length === 0) return null;
  const row = result[0].values[0];
  return {
    id: row[0],
    license_key: row[1],
    product: row[2],
    duration: row[3],
    expires_at: row[4],
    used: row[5],
    created_at: row[6]
  };
}

function deleteLicense(key) {
  db.run('DELETE FROM licenses WHERE license_key = ?', [key]);
  saveDatabase();
}

function searchLicenses(query) {
  const searchTerm = `%${query}%`;
  const result = db.exec(
    'SELECT * FROM licenses WHERE license_key LIKE ? OR product LIKE ? ORDER BY created_at DESC',
    [searchTerm, searchTerm]
  );
  if (result.length === 0) return [];
  return result[0].values.map(row => ({
    id: row[0],
    license_key: row[1],
    product: row[2],
    duration: row[3],
    expires_at: row[4],
    used: row[5],
    created_at: row[6]
  }));
}

function createLicense(licenseKey, product, duration, expiresAt) {
  const createdAt = new Date().toISOString();
  db.run(
    'INSERT INTO licenses (license_key, product, duration, expires_at, used, created_at) VALUES (?, ?, ?, ?, 0, ?)',
    [licenseKey, product, duration, expiresAt, createdAt]
  );
  saveDatabase();
}

module.exports = {
  initDatabase,
  getDb,
  getAdminByUsername,
  createUser,
  getAllUsers,
  getUserById,
  deleteUser,
  searchUsers,
  getAllLicenses,
  getLicenseByKey,
  deleteLicense,
  searchLicenses,
  createLicense
};