
import { useEffect, useState } from "react";
import {
  UserRound, ShieldCheck, Save, LockKeyhole,
  Eye, EyeOff, CalendarDays, Mail
} from "lucide-react";
import { api } from "../services/api";
import "./AccountSettings.css";

const unwrap = (response) => response?.data ?? response;

function AccountSettings() {
  const [profile, setProfile] = useState(null);
  const [fullName, setFullName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const loadProfile = async () => {
    setLoading(true);
    setProfileError("");

    try {
      const result = unwrap(await api.get("/api/users/me"));
      setProfile(result);
      setFullName(result.fullName || "");
    } catch (error) {
      setProfileError(
        error?.response?.data?.message ||
        error?.message ||
        "Unable to load your profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const saveProfile = async (event) => {
    event.preventDefault();
    setProfileMessage("");
    setProfileError("");

    const cleanedName = fullName.trim();

    if (cleanedName.length < 2 || cleanedName.length > 100) {
      setProfileError("Your name must contain between 2 and 100 characters.");
      return;
    }

    setSavingProfile(true);

    try {
      const result = unwrap(
        await api.put("/api/users/me", { fullName: cleanedName })
      );

      setProfile(result);
      setFullName(result.fullName || cleanedName);
      setProfileMessage("Your profile has been updated.");
    } catch (error) {
      setProfileError(
        error?.response?.data?.message ||
        error?.message ||
        "Unable to update your profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordError("");

    if (newPassword.length < 8 || newPassword.length > 100) {
      setPasswordError("Your new password must contain 8–100 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Your new password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError("Your new password must be different from your current password.");
      return;
    }

    setSavingPassword(true);

    try {
      const result = unwrap(
        await api.patch("/api/users/me/password", {
          currentPassword,
          newPassword,
        })
      );

      setPasswordMessage(
        result?.message || "Your password has been changed successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError(
        error?.response?.data?.message ||
        error?.message ||
        "Unable to change your password. Check your current password."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Not available";

    return date.toLocaleDateString(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return <main className="account-page"><p>Loading your account...</p></main>;
  }

  if (!profile) {
    return (
      <main className="account-page">
        <div className="account-alert account-error">
          {profileError || "Your profile could not be loaded."}
        </div>
        <button className="account-button" onClick={loadProfile}>
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="account-page">
      <header className="account-heading">
        <span className="account-eyebrow">YOUR PERSONAL SPACE</span>
        <h1>Account & settings.</h1>
        <p>
          Keep your account details up to date and make sure your
          personal space stays secure.
        </p>
      </header>

      <section className="account-profile-card">
        <div className="account-avatar">
          <UserRound size={34} />
        </div>
        <div className="account-profile-intro">
          <span className="account-eyebrow">YOUR HERHARMONY ACCOUNT</span>
          <h2>{profile.fullName}</h2>
          <p>{profile.email}</p>
        </div>
        <div className="account-member-date">
          <CalendarDays size={16} />
          <span>Member since {formatDate(profile.createdAt)}</span>
        </div>
      </section>

      <section className="account-section">
        <div className="account-section-title">
          <span className="account-section-icon"><UserRound /></span>
          <div>
            <h2>Personal information</h2>
            <p>Manage the information associated with your account.</p>
          </div>
        </div>

        <form className="account-form" onSubmit={saveProfile}>
          <label>
            Full name
            <input
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              minLength={2}
              maxLength={100}
              required
            />
          </label>

          <label>
            Email address
            <span className="account-readonly-field">
              <Mail size={16} />
              {profile.email}
              <span className="account-readonly-tag">Registered</span>
            </span>
            <small>Your registered email cannot be changed here.</small>
          </label>

          {profileError && (
            <div className="account-alert account-error">{profileError}</div>
          )}

          {profileMessage && (
            <div className="account-alert account-success">{profileMessage}</div>
          )}

          <button className="account-button" type="submit" disabled={savingProfile}>
            <Save size={16} />
            {savingProfile ? "Saving..." : "Save profile"}
          </button>
        </form>
      </section>

      <section className="account-section">
        <div className="account-section-title">
          <span className="account-section-icon"><ShieldCheck /></span>
          <div>
            <h2>Password & security</h2>
            <p>Change your password to help keep your account secure.</p>
          </div>
        </div>

        <form className="account-form" onSubmit={changePassword}>
          <label>
            Current password
            <span className="account-password-field">
              <input
                type={showCurrent ? "text" : "password"}
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                aria-label={showCurrent ? "Hide current password" : "Show current password"}
              >
                {showCurrent ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </label>

          <label>
            New password
            <span className="account-password-field">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                minLength={8}
                maxLength={100}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                aria-label={showNew ? "Hide new password" : "Show new password"}
              >
                {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
            <small>Use between 8 and 100 characters.</small>
          </label>

          <label>
            Confirm new password
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              autoComplete="new-password"
              required
            />
          </label>

          {passwordError && (
            <div className="account-alert account-error">{passwordError}</div>
          )}

          {passwordMessage && (
            <div className="account-alert account-success">{passwordMessage}</div>
          )}

          <button className="account-button" type="submit" disabled={savingPassword}>
            <LockKeyhole size={16} />
            {savingPassword ? "Updating..." : "Change password"}
          </button>
        </form>
      </section>

      <footer className="account-footer">
        <ShieldCheck size={18} />
        Your account information is protected by HerHarmony authentication.
      </footer>
    </main>
  );
}

export default AccountSettings;
