import dotenv from "dotenv";

dotenv.config();

export const PORT = process.env.PORT || 4000;

export const CLIENT_ORIGIN =
  process.env.CLIENT_ORIGIN || "http://localhost:5173";

export const DATABASE_URL = process.env.SUPABASE_DB_URL || "";

export const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";

export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";

