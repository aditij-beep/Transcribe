import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { fetchProfile } from "../api/auth.js";

export default function ProfilePage() {
  const { user: localUser, token } = useAuth();
  const [remoteUser, setRemoteUser] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    if (!token) return;

    (async () => {
      try {
        const data = await fetchProfile(token);
        if (!ignore) {
          setRemoteUser(data.user);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load profile.");
        }
      }
    })();

    return () => {
      ignore = true;
    };
  }, [token]);

  const effectiveUser = remoteUser || localUser;

  return (
    <section className="card">
      <h1>Your profile</h1>
      {error && <p className="error">{error}</p>}
      {effectiveUser ? (
        <div className="profile">
          <p>
            <strong>Email:</strong> {effectiveUser.email}
          </p>
          <p>
            <strong>User ID:</strong> {effectiveUser.id}
          </p>
        </div>
      ) : (
        <p>Loading...</p>
      )}
    </section>
  );
}

