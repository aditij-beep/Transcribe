import express from "express";
import { createNote, listNotesByUser } from "../db.js";

const router = express.Router();

function summarizeTranscript(transcript) {
  if (!transcript) {
    return "";
  }

  const clean = transcript.trim();

  // For this first iteration, just keep it simple:
  // return up to 400 characters as the "summary".
  const MAX_CHARS = 400;
  if (clean.length <= MAX_CHARS) {
    return clean;
  }

  return `${clean.slice(0, MAX_CHARS).trim()}…`;
}

router.post("/", async (req, res) => {
  try {
    const { title, transcript } = req.body || {};

    if (!title || !transcript) {
      return res
        .status(400)
        .json({ message: "Both title and transcript are required." });
    }

    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized." });
    }

    const summary = summarizeTranscript(transcript);

    const note = await createNote({
      userId,
      title,
      transcript,
      summary,
    });

    return res.status(201).json({ note });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Create note error", err);
    return res.status(500).json({ message: "Internal server error." });
  }
});

router.get("/", async (req, res) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized." });
    }

    const notes = await listNotesByUser(userId);
    return res.json({ notes });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("List notes error", err);
    return res.status(500).json({ message: "Internal server error." });
  }
});

export default router;

