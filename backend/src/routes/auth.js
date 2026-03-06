import express from "express";
import { findUserByEmail, createUser } from "../db.js";
import { hashPassword, comparePassword, signAuthToken } from "../auth.js";

const router = express.Router();

router.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long." });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: "User with this email already exists." });
    }

    const passwordHash = await hashPassword(password);
    const newUser = await createUser({ email, passwordHash });
    const token = signAuthToken(newUser);

    return res.status(201).json({
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        createdAt: newUser.created_at,
      },
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Signup error", err);
    return res.status(500).json({ message: "Internal server error." });
  }
});

router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = signAuthToken(user);

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        createdAt: user.created_at,
      },
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Signin error", err);
    return res.status(500).json({ message: "Internal server error." });
  }
});

export default router;

