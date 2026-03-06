import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchNotes, createNote } from "../api/notes.js";

function formatDate(isoString) {
  const d = new Date(isoString);
  return d.toLocaleString();
}

function getSpeechRecognition() {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) return null;
  const recognition = new SpeechRecognition();
  recognition.lang = "en-US";
  recognition.interimResults = true;
  recognition.continuous = true;
  return recognition;
}

export default function NotesPage() {
  const { token } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [title, setTitle] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const recognitionRef = useRef(null);
  const transcriptRef = useRef("");

  useEffect(() => {
    let ignore = false;

    if (!token) {
      setLoadingNotes(false);
      return;
    }

    (async () => {
      try {
        const fetched = await fetchNotes(token);
        if (!ignore) {
          setNotes(fetched);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load notes.");
        }
      } finally {
        if (!ignore) {
          setLoadingNotes(false);
        }
      }
    })();

    return () => {
      ignore = true;
    };
  }, [token]);

  const startRecording = () => {
    setError("");
    const recognition = getSpeechRecognition();
    if (!recognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    transcriptRef.current = "";
    setTranscript("");

    recognition.onresult = (event) => {
      let text = transcriptRef.current;
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        if (res.isFinal) {
          text += `${res[0].transcript} `;
        }
      }
      transcriptRef.current = text;
      setTranscript(text.trim());
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event);
      setError("Speech recognition error. Please try again.");
      setIsRecording(false);
    };

    recognition.onend = () => {
      if (isRecording) {
        try {
          recognition.start();
        } catch {
          // Swallow restart errors.
        }
      }
    };

    try {
      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
    } catch (err) {
      console.error("Failed to start recognition", err);
      setError("Could not start recording.");
    }
  };

  const stopRecording = () => {
    const recognition = recognitionRef.current;
    if (recognition) {
      recognition.onend = null;
      recognition.stop();
      recognitionRef.current = null;
    }
    setIsRecording(false);
  };

  const handleSaveNote = async () => {
    if (!title.trim()) {
      setError("Please enter a title for this recording.");
      return;
    }
    if (!transcript.trim()) {
      setError("Transcript is empty. Record something first.");
      return;
    }

    setError("");
    setIsSaving(true);
    try {
      const note = await createNote({
        token,
        title: title.trim(),
        transcript: transcript.trim(),
      });
      setNotes((prev) => [note, ...prev]);
      setTitle("");
      setTranscript("");
      transcriptRef.current = "";
      setIsModalOpen(false);
    } catch (err) {
      setError(err.message || "Failed to save note.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenModal = () => {
    setError("");
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    if (isRecording) {
      stopRecording();
    }
    setIsModalOpen(false);
  };

  return (
    <>
      {/* Page-level header — outside the card */}
      <div className="notes-page-top">
        <div>
          <button
            type="button"
            onClick={handleOpenModal}
            className="btn-primary"
          >
            + Record session
          </button>
        </div>
        <div>
          <h1>All sessions</h1>
        </div>
      </div>

      {error && !isModalOpen && <p className="error">{error}</p>}

      {/* Notes grid — its own card */}
      <section className="notes-page">
        <div className="notes-list">
          <h2>Your sessions</h2>
          {loadingNotes ? (
            <p>Loading notes…</p>
          ) : notes.length === 0 ? (
            <p className="muted">
              No sessions yet. Click &quot;Record session&quot; to create one.
            </p>
          ) : (
            <div className="notes-grid">
              {notes.map((note) => (
                <div key={note.id} className="card note-card">
                  {/* Session badge */}
                  <span className="note-session-badge">Session</span>
                  <h3>{note.title}</h3>
                  <p className="note-date">
                    {note.created_at ? formatDate(note.created_at) : ""}
                  </p>
                  <p className="note-summary">{note.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Record session modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal">
            <header className="notes-header modal-header">
              <div>
                <h2>Record a new session</h2>
                <p className="muted">
                  Start recording your offline meeting, then save a text
                  summary card for later.
                </p>
              </div>
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                className={isRecording ? "btn-danger" : "btn-primary"}
              >
                {isRecording ? "Stop recording" : "Start recording"}
              </button>
            </header>

            {error && <p className="error">{error}</p>}

            <div className="note-composer">
              <label className="field">
                <span>Title</span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Project sync with marketing"
                />
              </label>

              <label className="field">
                <span>Transcript (English)</span>
                <textarea
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder={
                    isRecording
                      ? "Listening..."
                      : "Press Start recording and speak, or paste notes here."
                  }
                  rows={6}
                />
              </label>

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={handleSaveNote}
                  className="btn-primary"
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save session"}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="btn-secondary"
                  disabled={isSaving}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}