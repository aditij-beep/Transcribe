import { Routes, Route, Navigate, Link } from "react-router-dom";
import SignupPage from "./pages/Signup.jsx";
import SigninPage from "./pages/Signin.jsx";
import NotesPage from "./pages/Notes.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function NavBar() {
  const { user, logout } = useAuth();

  return (
    <header className="nav">
      <Link to="/" className="brand">
      Transcribe 🦊
      </Link>
      <nav className="nav-links">
        {user ? (
          <>
            <Link to="/notes">Notes</Link>
            <span className="nav-email">{user.email}</span>
            <button type="button" onClick={logout} className="btn-secondary">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/signin">Sign in</Link>
            <Link to="/signup">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/signin" replace />;
  }
  return children;
}

export default function App() {
  return (
    <div className="app">
      <NavBar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Navigate to="/signin" replace />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/signin" element={<SigninPage />} />
          <Route
            path="/notes"
            element={
              <ProtectedRoute>
                <NotesPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/signin" replace />} />
        </Routes>
      </main>
    </div>
  );
}

