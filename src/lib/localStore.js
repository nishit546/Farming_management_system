// Persistent file-based store to keep data across server restarts
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

const DATA_DIR = path.join(process.cwd(), "data");

function getFilePath(collection) {
  return path.join(DATA_DIR, `${collection}.json`);
}

// Ensure data directory and file exist
function initStore(collection) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const filePath = getFilePath(collection);
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([], null, 2), "utf-8");
  }
}

function readCollection(collection) {
  initStore(collection);
  try {
    const data = fs.readFileSync(getFilePath(collection), "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${collection} file:`, error);
    return [];
  }
}

function writeCollection(collection, data) {
  initStore(collection);
  try {
    fs.writeFileSync(getFilePath(collection), JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error(`Error writing ${collection} file:`, error);
  }
}

// --- USERS ---

export function getUserByEmail(email) {
  const users = readCollection("users");
  return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function addUser({ name, email, password, role = "Employee", faceData }) {
  const users = readCollection("users");

  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("User with this email already exists");
  }

  const user = {
    _id: crypto.randomUUID(), // Using _id to match Mongoose convention for frontend compat
    name,
    email,
    password,
    role,
    faceData: faceData || null,
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  writeCollection("users", users);
  return user;
}

export function listUsers() {
  const users = readCollection("users");
  return users.map(({ password, ...rest }) => rest);
}

export async function validatePassword(user, plain) {
  return bcrypt.compare(plain, user.password);
}

export function updateFaceData(email, faceData) {
  const users = readCollection("users");
  const userIndex = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());

  if (userIndex !== -1) {
    users[userIndex].faceData = faceData;
    writeCollection("users", users);
    return users[userIndex];
  }
  return null;
}

// --- RECORDS ---

export function getRecords(query = {}) {
  let records = readCollection("records");
  const users = readCollection("users");

  // Simple filtering
  if (query.employee) {
    records = records.filter(r => r.employee === query.employee);
  }
  if (query.status) {
    records = records.filter(r => r.status === query.status);
  }

  // Populate employee details
  return records.map(record => {
    const employee = users.find(u => u._id === record.employee);
    return {
      ...record,
      employee: employee ? { _id: employee._id, name: employee.name, email: employee.email } : null
    };
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function addRecord(data) {
  const records = readCollection("records");
  const newRecord = {
    _id: crypto.randomUUID(),
    ...data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  records.push(newRecord);
  writeCollection("records", records);
  return newRecord;
}

export function updateRecord(id, updates) {
  const records = readCollection("records");
  const index = records.findIndex(r => r._id === id);
  if (index === -1) return null;

  records[index] = { ...records[index], ...updates, updatedAt: new Date().toISOString() };
  writeCollection("records", records);
  return records[index];
}

export function deleteRecord(id) {
  let records = readCollection("records");
  const initialLength = records.length;
  records = records.filter(r => r._id !== id);
  if (records.length !== initialLength) {
    writeCollection("records", records);
    return true;
  }
  return false;
}

// --- FIELDS ---

export function getFields() {
  const fields = readCollection("fields");
  return fields.filter(f => f.isActive !== false).sort((a, b) => (a.order || 0) - (b.order || 0));
}

export function addField(data) {
  const fields = readCollection("fields");
  const newField = {
    _id: crypto.randomUUID(),
    isActive: true,
    ...data,
  };
  fields.push(newField);
  writeCollection("fields", fields);
  return newField;
}

export function clearStore() {
  writeCollection("users", []);
  writeCollection("records", []);
  writeCollection("fields", []);
}
