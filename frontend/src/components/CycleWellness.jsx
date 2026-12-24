
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  X,
  Heart,
  Droplets,
  Activity,
  LoaderCircle,
} from "lucide-react";
import { api } from "../services/api";

const symptomsList = [
  "Cramps",
  "Bloating",
  "Headache",
  "Back pain",
  "Fatigue",
  "Acne",
  "Breast tenderness",
  "Mood changes",
  "Food cravings",
  "Nausea",
];

const flowOptions = ["LIGHT", "MEDIUM", "HEAVY", "UNKNOWN"];

const emptyForm = {
  periodStartDate: "",
  periodEndDate: "",
  flowLevel: "MEDIUM",
  symptoms: [],
  notes: "",
};

function responseData(response) {
  return response?.data ?? response;
}

function formatDate(dateString) {
  if (!dateString) return "Not recorded";

  return new Date(`${dateString}T00:00:00`).toLocaleDateString(
    "en-IN",
    { day: "numeric", month: "short", year: "numeric" }
  );
}

function getDaysBetween(start, end) {
  if (!start) return 0;

  const first = new Date(`${start}T00:00:00`);
  const last = new Date(`${end || start}T00:00:00`);

  return Math.max(
    1,
    Math.round((last - first) / 86400000) + 1
  );
}

function isPeriodDay(date, entries) {
  const day = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

  return entries.some((entry) => {
    const start = entry.periodStartDate;
    const end = entry.periodEndDate || start;

    return start && day >= start && day <= end;
  });
}

export default function CycleWellness() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const loadEntries = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/api/cycles");
      const data = responseData(response);
      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to load your cycle records."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const sortedEntries = useMemo(() => {
    return [...entries].sort((a, b) =>
      (b.periodStartDate || "").localeCompare(a.periodStartDate || "")
    );
  }, [entries]);

  const latestEntry = sortedEntries[0];

  const totalPeriods = entries.length;

  const latestDuration = latestEntry
    ? getDaysBetween(
        latestEntry.periodStartDate,
        latestEntry.periodEndDate
      )
    : 0;

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];

    for (let i = 0; i < startOffset; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  }, [currentMonth]);

  const monthLabel = currentMonth.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  function changeMonth(amount) {
    setCurrentMonth((previous) =>
      new Date(
        previous.getFullYear(),
        previous.getMonth() + amount,
        1
      )
    );
  }

  function openNewForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(entry) {
    setEditingId(entry.id);
    setForm({
      periodStartDate: entry.periodStartDate || "",
      periodEndDate: entry.periodEndDate || "",
      flowLevel: entry.flowLevel || "MEDIUM",
      symptoms: entry.symptoms || [],
      notes: entry.notes || "",
    });
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  }

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function toggleSymptom(symptom) {
    setForm((previous) => ({
      ...previous,
      symptoms: previous.symptoms.includes(symptom)
        ? previous.symptoms.filter((item) => item !== symptom)
        : [...previous.symptoms, symptom],
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.periodStartDate) {
      setError("Please select a period start date.");
      return;
    }

    if (
      form.periodEndDate &&
      form.periodEndDate < form.periodStartDate
    ) {
      setError("Period end date cannot be before the start date.");
      return;
    }

    setSaving(true);

    const payload = {
      periodStartDate: form.periodStartDate,
      periodEndDate: form.periodEndDate || null,
      flowLevel: form.flowLevel,
      symptoms: form.symptoms,
      notes: form.notes.trim(),
    };

    try {
      if (editingId) {
        await api.put(`/api/cycles/${editingId}`, payload);
        setSuccess("Your cycle record has been updated.");
      } else {
        await api.post("/api/cycles", payload);
        setSuccess("Your period record has been saved.");
      }

      closeForm();
      await loadEntries();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to save your cycle record. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this cycle record?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/api/cycles/${id}`);
      setEntries((previous) =>
        previous.filter((entry) => entry.id !== id)
      );
      setSuccess("Cycle record deleted.");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to delete this record."
      );
    }
  }

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <main className="cycle-page">
      <section className="cycle-intro">
        <div className="cycle-intro-copy">
          <span className="cycle-eyebrow">
            YOUR BODY, YOUR RHYTHM
          </span>
          <h1>
            Understand your
            <br />
            <em>natural rhythm.</em>
          </h1>
          <p>
            A gentle space to record your period, notice patterns,
            and become more familiar with your cycle.
          </p>
          <button
            className="cycle-primary-button"
            onClick={openNewForm}
          >
            <Plus size={17} />
            Record a period
          </button>
        </div>

        <div className="cycle-intro-art">
          <div className="cycle-art-circle">
            <Heart size={42} strokeWidth={1.1} />
            <span>listen</span>
            <span>to your body</span>
          </div>
          <span className="cycle-art-caption">
            Every cycle is personal.
          </span>
        </div>
      </section>

      {error && (
        <div className="cycle-alert cycle-alert-error" role="alert">
          {error}
        </div>
      )}

      {success && (
        <div className="cycle-alert cycle-alert-success" role="status">
          {success}
        </div>
      )}

      <section className="cycle-stat-grid">
        <article className="cycle-stat-card">
          <span className="cycle-stat-icon">
            <CalendarDays size={19} />
          </span>
          <span className="cycle-stat-label">Recorded periods</span>
          <strong>{loading ? "—" : totalPeriods}</strong>
          <small>Entries saved</small>
        </article>

        <article className="cycle-stat-card">
          <span className="cycle-stat-icon">
            <Droplets size={19} />
          </span>
          <span className="cycle-stat-label">Latest flow</span>
          <strong className="cycle-stat-word">
            {loading ? "—" : latestEntry?.flowLevel || "—"}
          </strong>
          <small>Most recent record</small>
        </article>

        <article className="cycle-stat-card">
          <span className="cycle-stat-icon">
            <Activity size={19} />
          </span>
          <span className="cycle-stat-label">Latest duration</span>
          <strong>
            {loading || !latestEntry ? "—" : latestDuration}
          </strong>
          <small>
            {latestEntry ? "Days recorded" : "No period recorded yet"}
          </small>
        </article>
      </section>

      <section className="cycle-calendar-section">
        <div className="cycle-section-heading">
          <div>
            <span className="cycle-eyebrow">YOUR MONTH AT A GLANCE</span>
            <h2>Cycle calendar</h2>
            <p>Pink days indicate dates included in your saved period records.</p>
          </div>
        </div>

        <div className="cycle-calendar-card">
          <div className="cycle-calendar-top">
            <h3>{monthLabel}</h3>
            <div className="cycle-calendar-controls">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => changeMonth(-1)}
              >
                <ChevronLeft size={19} />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => changeMonth(1)}
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>

          <div className="cycle-calendar-grid">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (day) => (
                <span className="cycle-weekday" key={day}>
                  {day}
                </span>
              )
            )}

            {calendarDays.map((date, index) => {
              if (!date) {
                return (
                  <span
                    className="cycle-calendar-empty"
                    key={`empty-${index}`}
                  />
                );
              }

              const dateString = [
                date.getFullYear(),
                String(date.getMonth() + 1).padStart(2, "0"),
                String(date.getDate()).padStart(2, "0"),
              ].join("-");

              const periodDay = isPeriodDay(date, entries);
              const isToday = dateString === todayString;

              return (
                <span
                  key={dateString}
                  className={[
                    "cycle-calendar-day",
                    periodDay ? "is-period-day" : "",
                    isToday ? "is-today" : "",
                  ].filter(Boolean).join(" ")}
                  title={
                    periodDay
                      ? `Recorded period day: ${dateString}`
                      : dateString
                  }
                >
                  {date.getDate()}
                </span>
              );
            })}
          </div>

          <div className="cycle-calendar-legend">
            <span>
              <i className="legend-period" />
              Recorded period
            </span>
            <span>
              <i className="legend-today" />
              Today
            </span>
          </div>
        </div>
      </section>

      <section className="cycle-history-section">
        <div className="cycle-section-heading cycle-history-heading">
          <div>
            <span className="cycle-eyebrow">YOUR PERSONAL RECORD</span>
            <h2>Period history</h2>
            <p>Your saved entries, all in one place.</p>
          </div>

          <button
            className="cycle-outline-button"
            onClick={openNewForm}
          >
            <Plus size={16} />
            Add entry
          </button>
        </div>

        {loading ? (
          <div className="cycle-loading">
            <LoaderCircle className="cycle-spinner" size={22} />
            Loading your records...
          </div>
        ) : sortedEntries.length === 0 ? (
          <div className="cycle-empty-state">
            <CalendarDays size={30} strokeWidth={1.3} />
            <h3>Your story starts here</h3>
            <p>
              You haven't added a period record yet. Start by
              recording your most recent period.
            </p>
            <button
              className="cycle-primary-button"
              onClick={openNewForm}
            >
              <Plus size={17} />
              Add your first record
            </button>
          </div>
        ) : (
          <div className="cycle-history-list">
            {sortedEntries.map((entry) => (
              <article className="cycle-history-card" key={entry.id}>
                <div className="cycle-history-date">
                  <span className="cycle-history-month">
                    {entry.periodStartDate
                      ? new Date(
                          `${entry.periodStartDate}T00:00:00`
                        ).toLocaleDateString("en-IN", {
                          month: "short",
                        })
                      : ""}
                  </span>
                  <strong>
                    {entry.periodStartDate
                      ? new Date(
                          `${entry.periodStartDate}T00:00:00`
                        ).getDate()
                      : "—"}
                  </strong>
                </div>

                <div className="cycle-history-details">
                  <h3>
                    {formatDate(entry.periodStartDate)}
                  </h3>
                  <p>
                    End date: {formatDate(entry.periodEndDate)}
                  </p>

                  <div className="cycle-history-tags">
                    {entry.flowLevel && (
                      <span className="cycle-tag">
                        <Droplets size={13} />
                        {entry.flowLevel}
                      </span>
                    )}
                    {(entry.symptoms || []).slice(0, 4).map(
                      (symptom) => (
                        <span className="cycle-tag" key={symptom}>
                          {symptom}
                        </span>
                      )
                    )}
                    {(entry.symptoms || []).length > 4 && (
                      <span className="cycle-tag">
                        +{entry.symptoms.length - 4} more
                      </span>
                    )}
                  </div>

                  {entry.notes && (
                    <p className="cycle-history-notes">
                      {entry.notes}
                    </p>
                  )}
                </div>

                <div className="cycle-history-actions">
                  <button
                    type="button"
                    aria-label="Edit cycle record"
                    onClick={() => openEditForm(entry)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete cycle record"
                    onClick={() => handleDelete(entry.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="cycle-note">
        <Heart size={20} />
        <p>
          <strong>A gentle reminder:</strong> Every body is different.
          Your cycle may vary from month to month. These records are
          for personal awareness and are not a medical diagnosis.
        </p>
      </section>

      {showForm && (
        <div
          className="cycle-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <section
            className="cycle-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cycle-form-title"
          >
            <div className="cycle-modal-heading">
              <div>
                <span className="cycle-eyebrow">
                  YOUR CYCLE JOURNAL
                </span>
                <h2 id="cycle-form-title">
                  {editingId ? "Edit your record" : "Record your period"}
                </h2>
              </div>
              <button
                type="button"
                className="cycle-modal-close"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label className="cycle-field">
                Period start date *
                <input
                  type="date"
                  required
                  max={todayString}
                  value={form.periodStartDate}
                  onChange={(event) =>
                    updateField("periodStartDate", event.target.value)
                  }
                />
              </label>

              <label className="cycle-field">
                Period end date
                <input
                  type="date"
                  max={todayString}
                  min={form.periodStartDate || undefined}
                  value={form.periodEndDate}
                  onChange={(event) =>
                    updateField("periodEndDate", event.target.value)
                  }
                />
                <small>Leave blank if you don't know the end date yet.</small>
              </label>

              <fieldset className="cycle-fieldset">
                <legend>Flow level</legend>
                <div className="cycle-flow-options">
                  {flowOptions.map((flow) => (
                    <button
                      type="button"
                      key={flow}
                      className={
                        form.flowLevel === flow ? "selected" : ""
                      }
                      onClick={() => updateField("flowLevel", flow)}
                    >
                      {flow.charAt(0) + flow.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="cycle-fieldset">
                <legend>Symptoms (select any that apply)</legend>
                <div className="cycle-symptom-options">
                  {symptomsList.map((symptom) => (
                    <label
                      className={
                        form.symptoms.includes(symptom)
                          ? "selected"
                          : ""
                      }
                      key={symptom}
                    >
                      <input
                        type="checkbox"
                        checked={form.symptoms.includes(symptom)}
                        onChange={() => toggleSymptom(symptom)}
                      />
                      {symptom}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="cycle-field">
                Notes
                <textarea
                  rows="3"
                  maxLength="1000"
                  placeholder="Anything you'd like to remember about this period..."
                  value={form.notes}
                  onChange={(event) =>
                    updateField("notes", event.target.value)
                  }
                />
              </label>

              {error && (
                <div className="cycle-alert cycle-alert-error" role="alert">
                  {error}
                </div>
              )}

              <div className="cycle-modal-actions">
                <button
                  type="button"
                  className="cycle-cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cycle-primary-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle className="cycle-spinner" size={17} />
                      Saving...
                    </>
                  ) : (
                    editingId ? "Save changes" : "Save period record"
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
