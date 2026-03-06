import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRouter from "./routes/auth.js";
import notesRouter from "./routes/notes.js";
import { requireAuth } from "./middleware/auth.js";

dotenv.config();

const app = express();

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  })
);

app.use(express.json());

// Simple root endpoint to confirm server is running
app.get("/", (req, res) => {
  res.json({ message: "Server is working" });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);

// Notes endpoints (authenticated)
app.use("/api/notes", requireAuth, notesRouter);

// Example protected route using JWT
app.get("/api/profile", requireAuth, (req, res) => {
  const { userId, email } = req.user;
  return res.json({
    user: {
      id: userId,
      email,
    },
  });
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Auth backend listening on port ${PORT}`);
});

