import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_SECRET, JWT_EXPIRES_IN } from "./config.js";

const SALT_ROUNDS = 10;

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export async function comparePassword(plainPassword, hash) {
  return bcrypt.compare(plainPassword, hash);
}

export function signAuthToken(user) {
  if (!JWT_SECRET || JWT_SECRET === "dev_secret_change_me") {
    // eslint-disable-next-line no-console
    console.warn(
      "JWT_SECRET is not set or is using the default value. Set a strong secret in production."
    );
  }

  const payload = {
    userId: user.id,
    email: user.email,
  };

  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function verifyAuthToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

