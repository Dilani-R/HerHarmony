
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Footprints,
  Droplets,
  Moon,
  Dumbbell,
  Plus,
  Pencil,
  Trash2,
  X,
  RefreshCw,
} from "lucide-react";
import { api } from "../services/api";

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const emptyForm = () => ({
  date: today(),
  steps: "",
  activeMinutes: "",
  waterMl: "",
  sleepHours: "",
  exerciseType: "",
  exerciseMinutes: "",
  notes: "",
});

// Supports API helpers that return either the JSON body
// directly or an Axios-style { data: ... } response.
const getBody = (result) => result?.data ?? result;

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

export default function PhysicalWellness() {
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadEntries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await api.get("/api/wellness");
      const data = getBody(result);
      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const numberOrNull = (value) =>
    value === "" ? null : Number(value);

  const resetForm = () => {
    setForm(emptyForm());
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      date: form.date,
      steps: numberOrNull(form.steps),
      activeMinutes: numberOrNull(form.activeMinutes),
      waterMl: numberOrNull(form.waterMl),
      sleepHours: numberOrNull(form.sleepHours),
      exerciseType: form.exerciseType.trim() || null,
      exerciseMinutes: numberOrNull(form.exerciseMinutes),
      notes: form.notes.trim() || null,
    };

    try {
      if (editingId) {
        await api.put(`/api/wellness/${editingId}`, payload);
        setSuccess("Your wellness record has been updated.");
      } else {
        await api.post("/api/wellness", payload);
        setSuccess("Your wellness record has been saved.");
      }

      resetForm();
      await loadEntries();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (entry) => {
    setEditingId(entry.id);
    setForm({
      date: entry.date || today(),
      steps: entry.steps ?? "",
      activeMinutes: entry.activeMinutes ?? "",
      waterMl: entry.waterMl ?? "",
      sleepHours: entry.sleepHours ?? "",
      exerciseType: entry.exerciseType ?? "",
      exerciseMinutes: entry.exerciseMinutes ?? "",
      notes: entry.notes ?? "",
    });

    setError("");
    setSuccess("");
    document
      .getElementById("physical-entry-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this wellness record?")) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/api/wellness/${id}`);

      if (editingId === id) resetForm();

      setSuccess("Wellness record deleted.");
      await loadEntries();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const latest = entries[0];

  const metrics = [
    {
      label: "Steps",
      value: latest?.steps?.toLocaleString("en-IN") ?? "—",
      unit: "steps",
      icon: Footprints,
    },
    {
      label: "Water",
      value: latest?.waterMl?.toLocaleString("en-IN") ?? "—",
      unit: "ml",
      icon: Droplets,
    },
    {
      label: "Sleep",
      value: latest?.sleepHours ?? "—",
      unit: "hours",
      icon: Moon,
    },
    {
      label: "Active time",
      value: latest?.activeMinutes ?? "—",
      unit: "minutes",
      icon: Activity,
    },
  ];

  return (
    <main className="physical-page">
      <section className="physical-intro">
        <div>
          <span className="physical-eyebrow">YOUR BODY, YOUR RHYTHM</span>
          <h1>Physical <em>wellness.</em></h1>
          <p>
            A little attention to your body goes a long way.
            Keep track of your movement, hydration, rest and everyday activity.
          </p>
        </div>
        <div className="physical-intro-mark">
          <Activity size={42} strokeWidth={1} />
        </div>
      </section>

      <section className="physical-metrics">
        <div className="physical-section-heading">
          <div>
            <span className="physical-eyebrow">A QUICK LOOK</span>
            <h2>Latest recorded day</h2>
          </div>
          <span className="physical-date">
            {latest?.date || "No records yet"}
          </span>
        </div>

        <div className="physical-metric-grid">
          {metrics.map((metric) => {
            const Icon = metric.icon;

            return (
              <article className="physical-metric-card" key={metric.label}>
                <div className="physical-metric-icon">
                  <Icon size={21} />
                </div>
                <span>{metric.label}</span>
                <strong>{metric.value}</strong>
                <small>{metric.unit}</small>
              </article>
            );
          })}
        </div>
      </section>

      <section className="physical-entry-section" id="physical-entry-form">
        <div className="physical-section-heading">
          <div>
            <span className="physical-eyebrow">DAILY CHECK-IN</span>
            <h2>{editingId ? "Edit your entry" : "Record how you moved"}</h2>
            <p>There is no perfect number. Just start where you are.</p>
          </div>
          {editingId && (
            <button
              type="button"
              className="physical-cancel-button"
              onClick={resetForm}
            >
              <X size={16} /> Cancel edit
            </button>
          )}
        </div>

        <form className="physical-form" onSubmit={handleSubmit}>
          <div className="physical-form-grid">
            <label>
              Date *
              <input
                type="date"
                name="date"
                value={form.date}
                max={today()}
                onChange={updateField}
                required
              />
            </label>

            <label>
              Steps
              <input
                type="number"
                name="steps"
                min="0"
                step="1"
                placeholder="e.g. 6500"
                value={form.steps}
                onChange={updateField}
              />
            </label>

            <label>
              Water intake (ml)
              <input
                type="number"
                name="waterMl"
                min="0"
                step="1"
                placeholder="e.g. 2000"
                value={form.waterMl}
                onChange={updateField}
              />
            </label>

            <label>
              Sleep (hours)
              <input
                type="number"
                name="sleepHours"
                min="0"
                max="24"
                step="0.1"
                placeholder="e.g. 7.5"
                value={form.sleepHours}
                onChange={updateField}
              />
            </label>

            <label>
              Active minutes
              <input
                type="number"
                name="activeMinutes"
                min="0"
                step="1"
                placeholder="e.g. 30"
                value={form.activeMinutes}
                onChange={updateField}
              />
            </label>

            <label>
              Type of exercise
              <input
                type="text"
                name="exerciseType"
                maxLength="80"
                placeholder="e.g. Walking, yoga"
                value={form.exerciseType}
                onChange={updateField}
              />
            </label>

            <label>
              Exercise duration (minutes)
              <input
                type="number"
                name="exerciseMinutes"
                min="0"
                step="1"
                placeholder="e.g. 20"
                value={form.exerciseMinutes}
                onChange={updateField}
              />
            </label>
          </div>

          <label className="physical-notes-label">
            A note to yourself
            <textarea
              name="notes"
              maxLength="500"
              rows="3"
              placeholder="How did your body feel today?"
              value={form.notes}
              onChange={updateField}
            />
          </label>

          {error && <p className="physical-message error">{error}</p>}
          {success && <p className="physical-message success">{success}</p>}

          <button
            className="physical-save-button"
            type="submit"
            disabled={saving}
          >
            {saving ? "Saving..." : editingId ? "Update entry" : "Save today's entry"}
            <Plus size={17} />
          </button>
        </form>
      </section>

      <section className="physical-history">
        <div className="physical-section-heading">
          <div>
            <span className="physical-eyebrow">YOUR JOURNEY</span>
            <h2>Wellness history</h2>
          </div>
          <button
            className="physical-refresh-button"
            type="button"
            onClick={loadEntries}
            disabled={loading}
            aria-label="Refresh wellness history"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {loading ? (
          <p className="physical-empty">Loading your wellness records...</p>
        ) : entries.length === 0 ? (
          <div className="physical-empty">
            <Dumbbell size={30} strokeWidth={1.3} />
            <h3>Your journey starts here.</h3>
            <p>Your saved wellness entries will appear here.</p>
          </div>
        ) : (
          <div className="physical-history-list">
            {entries.map((entry) => (
              <article className="physical-history-card" key={entry.id}>
                <div className="physical-history-date">
                  <strong>{entry.date}</strong>
                  <span>
                    {entry.exerciseType || "Daily wellness"}
                  </span>
                </div>

                <div className="physical-history-details">
                  <span>{entry.steps ?? "—"} steps</span>
                  <span>{entry.waterMl ?? "—"} ml water</span>
                  <span>{entry.sleepHours ?? "—"} hrs sleep</span>
                  <span>{entry.activeMinutes ?? "—"} active min</span>
                </div>

                {entry.notes && (
                  <p className="physical-history-note">{entry.notes}</p>
                )}

                <div className="physical-history-actions">
                  <button
                    type="button"
                    onClick={() => handleEdit(entry)}
                    aria-label="Edit record"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    aria-label="Delete record"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
