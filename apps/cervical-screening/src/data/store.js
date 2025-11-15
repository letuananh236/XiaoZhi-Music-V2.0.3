const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'database.json');
const DEFAULT_DATA = { patients: [], exams: [], appointments: [] };

function readStore() {
  if (!fs.existsSync(DATA_FILE)) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2));
    return { ...DEFAULT_DATA };
  }

  const raw = fs.readFileSync(DATA_FILE, 'utf8');
  try {
    const data = JSON.parse(raw);
    return { ...DEFAULT_DATA, ...data };
  } catch (error) {
    console.error('Failed to parse data store, resetting to defaults.', error);
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DATA, null, 2));
    return { ...DEFAULT_DATA };
  }
}

function writeStore(data) {
  const payload = {
    patients: data.patients ?? [],
    exams: data.exams ?? [],
    appointments: data.appointments ?? []
  };
  fs.writeFileSync(DATA_FILE, JSON.stringify(payload, null, 2));
}

module.exports = {
  readStore,
  writeStore
};
