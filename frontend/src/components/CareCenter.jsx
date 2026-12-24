
import { useEffect, useState } from "react";
import {
  Bell, BellRing, Plus, Trash2, Pencil, X,
  Check, Clock, Droplets, Moon, Activity,
  Heart, CalendarDays, RefreshCw
} from "lucide-react";
import { api } from "../services/api";
import "./CareCenter.css";

const reminderTypes = [
  { value: "HYDRATION", label: "Hydration", icon: Droplets },
  { value: "CYCLE", label: "Cycle care", icon: Heart },
  { value: "SLEEP", label: "Sleep", icon: Moon },
  { value: "EXERCISE", label: "Movement", icon: Activity },
  { value: "GENERAL", label: "General", icon: Bell },
];

const weekdays = [
  "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY",
  "FRIDAY", "SATURDAY", "SUNDAY"
];

const emptyForm = {
  title: "",
  message: "",
  type: "GENERAL",
  reminderTime: "09:00",
  daysOfWeek: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"],
  enabled: true,
};

const unwrap = (response) => response?.data ?? response;

function CareCenter() {
  const [reminders, setReminders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [reminderResult, notificationResult] = await Promise.all([
        api.get("/api/reminders"),
        api.get("/api/notifications"),
      ]);

      setReminders(unwrap(reminderResult) || []);
      setNotifications(unwrap(notificationResult) || []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to load your care information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateForm = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const toggleDay = (day) => {
    setForm((previous) => ({
      ...previous,
      daysOfWeek: previous.daysOfWeek.includes(day)
        ? previous.daysOfWeek.filter((item) => item !== day)
        : [...previous.daysOfWeek, day],
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const saveReminder = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (form.daysOfWeek.length === 0) {
      setError("Please select at least one repeat day.");
      return;
    }

    setSaving(true);

    const payload = {
      ...form,
      daysOfWeek: form.daysOfWeek,
      reminderTime: form.reminderTime,
    };

    try {
      if (editingId) {
        await api.put(`/api/reminders/${editingId}`, payload);
        setMessage("Your reminder has been updated.");
      } else {
        await api.post("/api/reminders", payload);
        setMessage("Your new reminder has been created.");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Could not save this reminder."
      );
    } finally {
      setSaving(false);
    }
  };

  const editReminder = (reminder) => {
    setEditingId(reminder.id);
    setForm({
      title: reminder.title || "",
      message: reminder.message || "",
      type: reminder.type || "GENERAL",
      reminderTime: (reminder.reminderTime || "09:00").slice(0, 5),
      daysOfWeek: reminder.daysOfWeek || [],
      enabled: reminder.enabled,
    });
    setShowForm(true);
    setMessage("");
    setError("");
  };

  const deleteReminder = async (id) => {
    if (!window.confirm("Delete this reminder?")) return;

    try {
      await api.delete(`/api/reminders/${id}`);
      setMessage("Reminder deleted.");
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not delete reminder.");
    }
  };

  const toggleReminder = async (reminder) => {
    const payload = {
      title: reminder.title,
      message: reminder.message,
      type: reminder.type,
      reminderTime: (reminder.reminderTime || "09:00").slice(0, 5),
      daysOfWeek: reminder.daysOfWeek || [],
      enabled: !reminder.enabled,
    };

    try {
      await api.put(`/api/reminders/${reminder.id}`, payload);
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not update reminder.");
    }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/api/notifications/${id}/read`);
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not update notification.");
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch("/api/notifications/read-all");
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not mark notifications as read.");
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/api/notifications/${id}`);
      await loadData();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not delete notification.");
    }
  };

  const unreadCount = notifications.filter((item) => !item.read).length;

  const formatDate = (value) => {
    if (!value) return "";
    return new Date(value).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <main className="care-page">
      <header className="care-heading">
        <div>
          <span className="care-eyebrow">YOUR PERSONAL WELLNESS SPACE</span>
          <h1>Care, in your own rhythm.</h1>
          <p>
            Small reminders can make room for meaningful moments of care.
            Build gentle routines that work for you.
          </p>
        </div>
        <div className="care-heading-art">
          <Heart size={58} strokeWidth={1} />
          <span>A little care, every day.</span>
        </div>
      </header>

      {error && <div className="care-alert care-error">{error}</div>}
      {message && <div className="care-alert care-success">{message}</div>}

      <section className="care-summary">
        <div>
          <span className="care-summary-icon"><BellRing /></span>
          <div>
            <strong>{reminders.length}</strong>
            <span>Your reminders</span>
          </div>
        </div>
        <div>
          <span className="care-summary-icon"><Bell /></span>
          <div>
            <strong>{unreadCount}</strong>
            <span>Unread notifications</span>
          </div>
        </div>
        <div>
          <span className="care-summary-icon"><Check /></span>
          <div>
            <strong>{reminders.filter((item) => item.enabled).length}</strong>
            <span>Active routines</span>
          </div>
        </div>
      </section>

      <section className="care-section">
        <div className="care-section-heading">
          <div>
            <span className="care-eyebrow">GENTLE ROUTINES</span>
            <h2>Your reminders</h2>
            <p>Choose when you would like HerHarmony to remind you.</p>
          </div>
          <button
            className="care-primary-button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
          >
            <Plus size={17} /> Add reminder
          </button>
        </div>

        {showForm && (
          <form className="care-form" onSubmit={saveReminder}>
            <div className="care-form-heading">
              <h3>{editingId ? "Edit reminder" : "Create a reminder"}</h3>
              <button type="button" className="care-icon-button" onClick={resetForm}>
                <X size={19} />
              </button>
            </div>

            <label>
              Reminder title
              <input
                required
                maxLength={100}
                value={form.title}
                onChange={(e) => updateForm("title", e.target.value)}
                placeholder="e.g. Take a hydration break"
              />
            </label>

            <label>
              Message
              <textarea
                required
                maxLength={500}
                value={form.message}
                onChange={(e) => updateForm("message", e.target.value)}
                placeholder="Write a gentle reminder for yourself..."
                rows={3}
              />
            </label>

            <div className="care-form-grid">
              <label>
                Reminder category
                <select
                  value={form.type}
                  onChange={(e) => updateForm("type", e.target.value)}
                >
                  {reminderTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="care-label-icon"><Clock size={15} /> Reminder time</span>
                <input
                  type="time"
                  required
                  value={form.reminderTime}
                  onChange={(e) => updateForm("reminderTime", e.target.value)}
                />
              </label>
            </div>

            <div className="care-day-field">
              <span>Repeat on</span>
              <div className="care-days">
                {weekdays.map((day) => (
                  <button
                    type="button"
                    key={day}
                    className={form.daysOfWeek.includes(day) ? "selected" : ""}
                    onClick={() => toggleDay(day)}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>

            <label className="care-enabled-option">
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(e) => updateForm("enabled", e.target.checked)}
              />
              Enable this reminder
            </label>

            <div className="care-form-actions">
              <button type="button" className="care-secondary-button" onClick={resetForm}>
                Cancel
              </button>
              <button type="submit" className="care-primary-button" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Save changes" : "Create reminder"}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <p className="care-empty">Loading your reminders...</p>
        ) : reminders.length === 0 ? (
          <div className="care-empty">
            <CalendarDays size={32} />
            <h3>No reminders yet</h3>
            <p>Create your first gentle wellness reminder.</p>
          </div>
        ) : (
          <div className="care-reminder-list">
            {reminders.map((reminder) => {
              const type = reminderTypes.find((item) => item.value === reminder.type);
              const TypeIcon = type?.icon || Bell;

              return (
                <article className="care-reminder-card" key={reminder.id}>
                  <span className="care-reminder-icon"><TypeIcon /></span>
                  <div className="care-reminder-content">
                    <div className="care-reminder-title">
                      <h3>{reminder.title}</h3>
                      <span className={reminder.enabled ? "care-status active" : "care-status"}>
                        {reminder.enabled ? "Active" : "Paused"}
                      </span>
                    </div>
                    <p>{reminder.message}</p>
                    <div className="care-reminder-meta">
                      <span><Clock size={14} /> {reminder.reminderTime?.slice(0, 5)}</span>
                      <span>{(reminder.daysOfWeek || []).map((day) => day.slice(0, 3)).join(" · ")}</span>
                      <span>{type?.label || reminder.type}</span>
                    </div>
                  </div>
                  <div className="care-reminder-actions">
                    <button title={reminder.enabled ? "Pause reminder" : "Enable reminder"} onClick={() => toggleReminder(reminder)}>
                      {reminder.enabled ? "Pause" : "Enable"}
                    </button>
                    <button title="Edit reminder" onClick={() => editReminder(reminder)}>
                      <Pencil size={16} />
                    </button>
                    <button title="Delete reminder" onClick={() => deleteReminder(reminder.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="care-section care-notifications">
        <div className="care-section-heading">
          <div>
            <span className="care-eyebrow">A NOTE FROM HERHARMONY</span>
            <h2>Your notifications</h2>
            <p>Updates and reminders created by your wellness routines.</p>
          </div>
          {unreadCount > 0 && (
            <button className="care-secondary-button" onClick={markAllRead}>
              <Check size={16} /> Mark all read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="care-empty">
            <Bell size={30} />
            <h3>All quiet for now</h3>
            <p>Your notifications will appear here.</p>
          </div>
        ) : (
          <div className="care-notification-list">
            {notifications.map((item) => (
              <article
                className={`care-notification ${item.read ? "is-read" : "is-unread"}`}
                key={item.id}
              >
                <span className="care-notification-dot" />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.message}</p>
                  <span className="care-notification-date">{formatDate(item.createdAt)}</span>
                </div>
                <div className="care-notification-actions">
                  {!item.read && (
                    <button onClick={() => markRead(item.id)}>Mark read</button>
                  )}
                  <button title="Delete notification" onClick={() => deleteNotification(item.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="care-refresh">
        <button onClick={loadData}><RefreshCw size={15} /> Refresh care center</button>
      </div>
    </main>
  );
}

export default CareCenter;
