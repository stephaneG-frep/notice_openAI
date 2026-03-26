const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const DEFAULT_DB = {
  users: [],
  usage: [],
};

async function ensureDb() {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.promises.access(DB_FILE, fs.constants.F_OK);
  } catch {
    await fs.promises.writeFile(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
  }
}

async function readDb() {
  await ensureDb();
  const raw = await fs.promises.readFile(DB_FILE, 'utf8');
  try {
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      usage: Array.isArray(parsed.usage) ? parsed.usage : [],
    };
  } catch {
    return { ...DEFAULT_DB };
  }
}

async function writeDb(db) {
  await ensureDb();
  await fs.promises.writeFile(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

module.exports = {
  readDb,
  writeDb,
};
