import 'dotenv/config';
import pg from 'pg';

const { Pool } = pg;

let pool = null;
let poolConnectionString = null;
let schemaInitialized = false;
let schemaPromise = null;

export class DatabaseConfigError extends Error {
  constructor(message, code = 'DATABASE_NOT_CONFIGURED') {
    super(message);
    this.name = 'DatabaseConfigError';
    this.statusCode = 503;
    this.code = code;
  }
}

function normalizeDatabaseUrl(rawValue) {
  if (!rawValue || typeof rawValue !== 'string') return '';
  let cleaned = rawValue.trim();

  // Strip accidental surrounding quotes
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  // Strip accidental leading "DATABASE_URL=" or "psql "
  if (cleaned.startsWith('DATABASE_URL=')) {
    cleaned = cleaned.slice('DATABASE_URL='.length).trim();
  }
  if (cleaned.startsWith('psql ')) {
    cleaned = cleaned.slice('psql '.length).trim();
    if (
      (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
      (cleaned.startsWith("'") && cleaned.endsWith("'"))
    ) {
      cleaned = cleaned.slice(1, -1).trim();
    }
  }

  return cleaned;
}

function validateDatabaseUrl(connectionString) {
  if (
    !connectionString ||
    connectionString === 'MY_DATABASE_URL' ||
    connectionString === 'YOUR_DATABASE_URL'
  ) {
    throw new DatabaseConfigError(
      'Database connection is not configured. Add DATABASE_URL to your server environment or Secrets panel.',
      'DATABASE_NOT_CONFIGURED'
    );
  }

  if (!/^postgres(ql)?:\/\//i.test(connectionString)) {
    throw new DatabaseConfigError(
      'DATABASE_URL must be a valid PostgreSQL URI starting with postgresql:// or postgres://.',
      'INVALID_DATABASE_URL'
    );
  }

  let parsed;
  try {
    parsed = new URL(connectionString);
  } catch {
    throw new DatabaseConfigError(
      'DATABASE_URL could not be parsed. If your database password contains special characters (@, #, ?, /), URL-encode them.',
      'INVALID_DATABASE_URL'
    );
  }

  if (!parsed.hostname || parsed.hostname === 'base' || /[\[\]]/.test(parsed.hostname)) {
    throw new DatabaseConfigError(
      'DATABASE_URL is missing a valid PostgreSQL host. Check that placeholders like [YOUR-PASSWORD] are replaced.',
      'INVALID_DATABASE_URL'
    );
  }

  if (/[\[\]]/.test(parsed.password || '')) {
    throw new DatabaseConfigError(
      'DATABASE_URL still contains placeholder brackets in the password. Replace [YOUR-PASSWORD] with your actual Supabase database password.',
      'INVALID_DATABASE_URL'
    );
  }
}

function resolveSslConfig(connectionString) {
  if (!connectionString) return false;
  const lower = connectionString.toLowerCase();
  if (
    lower.includes('localhost') ||
    lower.includes('127.0.0.1') ||
    lower.includes('sslmode=disable')
  ) {
    return false;
  }
  return { rejectUnauthorized: false };
}

export function isDatabaseConfigured() {
  const normalized = normalizeDatabaseUrl(process.env.DATABASE_URL);
  return Boolean(normalized && normalized !== 'MY_DATABASE_URL' && normalized !== 'YOUR_DATABASE_URL');
}

export function getPool() {
  const connectionString = normalizeDatabaseUrl(process.env.DATABASE_URL);
  validateDatabaseUrl(connectionString);

  if (pool && poolConnectionString !== connectionString) {
    void pool.end().catch(() => {});
    pool = null;
    schemaInitialized = false;
    schemaPromise = null;
  }

  if (!pool) {
    poolConnectionString = connectionString;
    pool = new Pool({
      connectionString,
      ssl: resolveSslConfig(connectionString),
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    pool.on('error', (err) => {
      console.error('Unexpected PostgreSQL pool error:', err.message);
    });
  }

  return pool;
}

export async function ensureTasksTable() {
  if (schemaInitialized) return;
  if (schemaPromise) return schemaPromise;

  schemaPromise = (async () => {
    const activePool = getPool();
    try {
      await activePool.query(`
        CREATE EXTENSION IF NOT EXISTS pgcrypto;

        CREATE TABLE IF NOT EXISTS tasks (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          title VARCHAR(255) NOT NULL,
          description TEXT DEFAULT '',
          category VARCHAR(100) DEFAULT 'General',
          priority VARCHAR(20) NOT NULL DEFAULT 'Medium'
            CONSTRAINT tasks_priority_check CHECK (priority IN ('Low', 'Medium', 'High')),
          status VARCHAR(20) NOT NULL DEFAULT 'Pending'
            CONSTRAINT tasks_status_check CHECK (status IN ('Pending', 'In Progress', 'Completed')),
          due_date TIMESTAMPTZ NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks (status);
        CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks (priority);
        CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks (category);
        CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks (due_date);
        CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks (created_at DESC);

        CREATE OR REPLACE FUNCTION update_tasks_updated_at()
        RETURNS TRIGGER AS $$
        BEGIN
          NEW.updated_at = NOW();
          RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;

        DROP TRIGGER IF EXISTS trg_tasks_updated_at ON tasks;

        CREATE TRIGGER trg_tasks_updated_at
        BEFORE UPDATE ON tasks
        FOR EACH ROW
        EXECUTE FUNCTION update_tasks_updated_at();
      `);
      schemaInitialized = true;
    } catch (error) {
      // If the DB role lacks DDL permissions but the table was created via SQL migration,
      // verify table readability before failing.
      try {
        await activePool.query('SELECT 1 FROM tasks LIMIT 1');
        schemaInitialized = true;
      } catch {
        schemaPromise = null;
        throw error;
      }
    }
  })();

  return schemaPromise;
}

export async function query(text, params = []) {
  const activePool = getPool();
  return activePool.query(text, params);
}

export async function checkConnection() {
  if (!isDatabaseConfigured()) {
    return {
      configured: false,
      connected: false,
      message: 'DATABASE_URL is not configured.',
    };
  }

  try {
    const activePool = getPool();
    await activePool.query('SELECT NOW() AS now');
    await ensureTasksTable();
    return {
      configured: true,
      connected: true,
      message: 'Connected to PostgreSQL.',
    };
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      return {
        configured: error.code !== 'DATABASE_NOT_CONFIGURED',
        connected: false,
        code: error.code,
        message: error.message,
      };
    }
    return {
      configured: true,
      connected: false,
      code: 'DATABASE_UNAVAILABLE',
      message: 'Unable to reach PostgreSQL database.',
    };
  }
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
    schemaInitialized = false;
    schemaPromise = null;
  }
}
