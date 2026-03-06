import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
});

function extractErrorMessage(error) {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message) {
    return error.message;
  }
  return "Something went wrong. Please try again.";
}

export async function fetchNotes(token) {
  try {
    const res = await api.get("/api/notes", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data.notes;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

export async function createNote({ token, title, transcript }) {
  try {
    const res = await api.post(
      "/api/notes",
      { title, transcript },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data.note;
  } catch (err) {
    throw new Error(extractErrorMessage(err));
  }
}

