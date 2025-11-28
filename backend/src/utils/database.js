import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbInstance = null;

export async function getDb() {
  if (!dbInstance) {
    dbInstance = await open({
      filename: path.join(__dirname, '../../database/taskflow.db'),
      driver: sqlite3.Database
    });
    
    // Enable foreign keys
    await dbInstance.run('PRAGMA foreign_keys = ON');
    
    // Enable WAL mode for better performance
    await dbInstance.run('PRAGMA journal_mode = WAL');
  }
  
  return dbInstance;
}

export async function initializeDatabase() {
  const db = await getDb();
  
  try {
    // Read and execute schema
    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    const schema = await readFile(schemaPath, 'utf8');
    await db.exec(schema);
    
    console.log('✅ Database initialized successfully');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
}

export async function closeDatabase() {
  if (dbInstance) {
    await dbInstance.close();
    dbInstance = null;
  }
}

// Utility functions for common operations
export const dbHelpers = {
  async findOne(table, where) {
    const db = await getDb();
    const keys = Object.keys(where);
    const conditions = keys.map(key => `${key} = ?`).join(' AND ');
    const values = keys.map(key => where[key]);
    
    return db.get(`SELECT * FROM ${table} WHERE ${conditions}`, values);
  },
  
  async findMany(table, where = {}, options = {}) {
    const db = await getDb();
    const keys = Object.keys(where);
    let query = `SELECT * FROM ${table}`;
    const values = [];
    
    if (keys.length > 0) {
      const conditions = keys.map(key => `${key} = ?`).join(' AND ');
      query += ` WHERE ${conditions}`;
      values.push(...keys.map(key => where[key]));
    }
    
    if (options.orderBy) {
      query += ` ORDER BY ${options.orderBy} ${options.order || 'ASC'}`;
    }
    
    if (options.limit) {
      query += ` LIMIT ${options.limit}`;
    }
    
    return db.all(query, values);
  },
  
  async count(table, where = {}) {
    const db = await getDb();
    const keys = Object.keys(where);
    let query = `SELECT COUNT(*) as count FROM ${table}`;
    const values = [];
    
    if (keys.length > 0) {
      const conditions = keys.map(key => `${key} = ?`).join(' AND ');
      query += ` WHERE ${conditions}`;
      values.push(...keys.map(key => where[key]));
    }
    
    const result = await db.get(query, values);
    return result.count;
  }
};