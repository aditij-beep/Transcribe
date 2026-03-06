import pkg from "pg";
import { DATABASE_URL } from "./config.js";

const { Pool } = pkg;

if (!DATABASE_URL) {
  // eslint-disable-next-line no-console
  console.warn(
    "DATABASE_URL (SUPABASE_DB_URL) is not set. Database queries will fail until it is configured."
  );
}

export const pool = new Pool({
  connectionString: DATABASE_URL || undefined,
  ssl: DATABASE_URL
    ? {
        rejectUnauthorized: false,
      }
    : false,
});

export async function findUserByEmail(email) {
  const { rows } = await pool.query(
    "SELECT id, email, password_hash, created_at FROM users WHERE email = $1",
    [email]
  );
  return rows[0] || null;
}

export async function createUser({ email, passwordHash }) {
  const { rows } = await pool.query(
    `INSERT INTO users (email, password_hash)
     VALUES ($1, $2)
     RETURNING id, email, created_at`,
    [email, passwordHash]
  );
  return rows[0];
}

export async function createNote({ userId, title, transcript, summary }) {
  const { rows } = await pool.query(
    `INSERT INTO notes (user_id, title, transcript, summary)
     VALUES ($1, $2, $3, $4)
     RETURNING id, user_id, title, transcript, summary, created_at`,
    [userId, title, transcript, summary]
  );
  return rows[0];
}

export async function listNotesByUser(userId) {
  const { rows } = await pool.query(
    `SELECT id, user_id, title, transcript, summary, created_at
     FROM notes
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  return rows;
}

pool.query("SELECT NOW()")
  .then(() => console.log("✅ DB Connected"))
  .catch(err => console.error(err));
