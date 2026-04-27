import { LogIn } from "lucide-react";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function LoginPage() {
  const { user, login, register, loginWithGoogle, hasFirebaseConfig } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ displayName: "", email: "", password: "" });
  const [error, setError] = useState("");

  if (user) {
    return <Navigate to="/profile" replace />;
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      if (mode === "register") {
        await register(form.displayName, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="page-shell auth-page">
      <section className="auth-panel">
        <div className="page-title">
          <p className="eyebrow">Firebase account</p>
          <h1>{mode === "register" ? "Create account" : "Welcome back"}</h1>
        </div>
        {!hasFirebaseConfig && (
          <p className="notice">
            Firebase environment values are missing. Add them to `frontend/.env` before signing in.
          </p>
        )}
        <form className="auth-form" onSubmit={submit}>
          {mode === "register" && (
            <input
              value={form.displayName}
              onChange={(event) => setForm({ ...form, displayName: event.target.value })}
              placeholder="Display name"
              required
            />
          )}
          <input
            type="email"
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder="Email"
            required
          />
          <input
            type="password"
            value={form.password}
            onChange={(event) => setForm({ ...form, password: event.target.value })}
            placeholder="Password"
            minLength={6}
            required
          />
          {error && <p className="error-text">{error}</p>}
          <button className="primary-button" type="submit" disabled={!hasFirebaseConfig}>
            <LogIn size={18} />
            {mode === "register" ? "Create account" : "Sign in"}
          </button>
        </form>
        <div className="auth-switcher">
          <button className="ghost-button" onClick={() => setMode(mode === "login" ? "register" : "login")}>
            {mode === "login" ? "Need an account?" : "Already have an account?"}
          </button>
          <button className="secondary-button" onClick={loginWithGoogle} disabled={!hasFirebaseConfig}>
            Continue with Google
          </button>
        </div>
      </section>
    </main>
  );
}
