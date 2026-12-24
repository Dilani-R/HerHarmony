
import { useState } from "react";
import { ArrowRight, Flower2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register({ onSwitchToLogin }) {
  const { register, loading } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    try {
      const response = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      });

      setSuccess(
        response?.message || "Account created successfully!"
      );

      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

    } catch (err) {
      setError(err.message || "Unable to create your account.");
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-image">
        <div className="auth-image-overlay">
          <span>HERHARMONY · A NEW CHAPTER</span>
          <h1>Begin<br />with <em>you.</em></h1>
          <p>Your story. Your rhythm.<br />Your own kind of wellbeing.</p>
        </div>
      </div>

      <section className="auth-panel">
        <div className="auth-brand">
          <Flower2 size={25} />
          <span>herharmony</span>
        </div>

        <div className="auth-content">
          <span className="auth-eyebrow">YOUR JOURNEY STARTS HERE</span>
          <h2>Make room<br /><em>for yourself.</em></h2>
          <p>Create your personal wellness space.</p>

          <form onSubmit={handleSubmit}>
            <label htmlFor="register-name">FULL NAME</label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
              required
            />

            <label htmlFor="register-email">EMAIL ADDRESS</label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />

            <label htmlFor="register-password">PASSWORD</label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              required
            />

            <label htmlFor="register-confirm">CONFIRM PASSWORD</label>
            <input
              id="register-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Enter your password again"
              required
            />

            {error && <p className="auth-error" role="alert">{error}</p>}
            {success && <p className="auth-success" role="status">{success}</p>}

            <button className="auth-submit" disabled={loading}>
              {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <button type="button" onClick={onSwitchToLogin}>
              Sign in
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
