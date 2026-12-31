const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '..', '..', 'campus2career.db');
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

let dbInstance = null;

function getDb() {
  if (!dbInstance) {
    dbInstance = new DatabaseSync(dbPath);
    // Enforce relational integrity and foreign keys
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    dbInstance.exec('PRAGMA journal_mode = WAL;');
  }
  return dbInstance;
}

function initSchema() {
  const db = getDb();
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);

  try {
    db.exec('ALTER TABLE students ADD COLUMN cgpa REAL DEFAULT 7.8;');
  } catch (e) {}
  try {
    db.exec('ALTER TABLE students ADD COLUMN active_backlogs INTEGER DEFAULT 0;');
  } catch (e) {}

  return true;
}

// Database helper methods
const db = {
  getRawDb: getDb,
  initSchema,

  // Execute a query returning multiple rows
  all: (sql, params = []) => {
    const stmt = getDb().prepare(sql);
    return stmt.all(...params);
  },

  // Execute a query returning a single row
  get: (sql, params = []) => {
    const stmt = getDb().prepare(sql);
    return stmt.get(...params);
  },

  // Execute an INSERT/UPDATE/DELETE query returning lastInsertRowid & changes
  run: (sql, params = []) => {
    const stmt = getDb().prepare(sql);
    return stmt.run(...params);
  },

  // Execute raw DDL/SQL batch
  exec: (sql) => {
    return getDb().exec(sql);
  },

  // Execute in a transaction
  transaction: (callback) => {
    const raw = getDb();
    raw.exec('BEGIN TRANSACTION;');
    try {
      const result = callback();
      raw.exec('COMMIT;');
      return result;
    } catch (err) {
      raw.exec('ROLLBACK;');
      throw err;
    }
  }
};

module.exports = db;
