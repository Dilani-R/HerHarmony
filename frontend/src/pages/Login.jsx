
import { useState } from "react";
import { ArrowRight, Flower2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login({ onSwitchToRegister }) {
  const { login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      await login({ email: email.trim(), password });
    } catch (err) {
      setError(err.message || "Unable to log in.");
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-image">
        <div className="auth-image-overlay">
          <span>HERHARMONY · BODY / MIND / YOU</span>
          <h1>A world<br />of <em>her</em><br />own.</h1>
          <p>A little more understanding.<br />A little more kindness.</p>
        </div>
      </div>

      <section className="auth-panel">
        <div className="auth-brand">
          <Flower2 size={25} />
          <span>herharmony</span>
        </div>

        <div className="auth-content">
          <span className="auth-eyebrow">WELCOME BACK</span>
          <h2>Your space<br /><em>is waiting.</em></h2>
          <p>Sign in to continue your wellness journey.</p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">EMAIL ADDRESS</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />

            <label htmlFor="login-password">PASSWORD</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="auth-submit" disabled={loading}>
              {loading ? "SIGNING IN..." : "SIGN IN"}
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="auth-switch">
            New to HerHarmony?{" "}
            <button type="button" onClick={onSwitchToRegister}>
              Create an account
            </button>
          </p>

          <span className="auth-privacy">
            YOUR WELLBEING. YOUR PRIVACY.
          </span>
        </div>
      </section>
    </main>
  );
}
