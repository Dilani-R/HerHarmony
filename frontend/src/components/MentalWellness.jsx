
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Heart,
  Smile,
  BookOpen,
  Brain,
  Activity,
  Pencil,
  Trash2,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { api } from "../services/api";

const today = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
};

const moodOptions = [
  { value: "HAPPY", label: "Happy", symbol: "☀️" },
  { value: "CALM", label: "Calm", symbol: "🌿" },
  { value: "GOOD", label: "Good", symbol: "🌷" },
  { value: "NEUTRAL", label: "Okay", symbol: "☁️" },
  { value: "SAD", label: "Low", symbol: "🌧️" },
  { value: "ANXIOUS", label: "Anxious", symbol: "🫧" },
];

const feelingOptions = [
  "Grateful",
  "Relaxed",
  "Motivated",
  "Happy",
  "Loved",
  "Hopeful",
  "Tired",
  "Stressed",
  "Anxious",
  "Overwhelmed",
  "Lonely",
  "Peaceful",
  "Confident",
  "Unfocused",
  "Sad",
];

const emptyForm = () => ({
  date: today(),
  mood: "HAPPY",
  moodScore: 5,
  stressLevel: 5,
  energyLevel: 5,
  feelings: [],
  journalEntry: "",
});

const getBody = (result) => result?.data ?? result;

const getErrorMessage = (error) =>
  error?.response?.data?.message ||
  error?.message ||
  "Something went wrong. Please try again.";

function RatingControl({ label, value, onChange, description }) {
  return (
    <div className="mental-rating">
      <div className="mental-rating-heading">
        <div>
          <strong>{label}</strong>
          <span>{description}</span>
        </div>
        <strong className="mental-rating-value">{value}/10</strong>
      </div>

      <input
        type="range"
        min="1"
        max="10"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />

      <div className="mental-rating-scale">
        <span>1 · Low</span>
        <span>10 · High</span>
      </div>
    </div>
  );
}

export default function MentalWellness() {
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
      const result = await api.get("/api/mental-wellness");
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

  const toggleFeeling = (feeling) => {
    setForm((previous) => {
      const selected = previous.feelings.includes(feeling);

      if (selected) {
        return {
          ...previous,
          feelings: previous.feelings.filter((item) => item !== feeling),
        };
      }

      if (previous.feelings.length >= 10) {
        setError("You can select up to 10 feelings.");
        return previous;
      }

      setError("");
      return {
        ...previous,
        feelings: [...previous.feelings, feeling],
      };
    });
  };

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
      mood: form.mood,
      moodScore: Number(form.moodScore),
      stressLevel: Number(form.stressLevel),
      energyLevel: Number(form.energyLevel),
      feelings: form.feelings,
      journalEntry: form.journalEntry.trim(),
    };

    try {
      if (editingId) {
        await api.put(`/api/mental-wellness/${editingId}`, payload);
        setSuccess("Your reflection has been updated.");
      } else {
        await api.post("/api/mental-wellness", payload);
        setSuccess("Your check-in has been saved. Thank you for taking a moment for yourself.");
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
      mood: entry.mood || "HAPPY",
      moodScore: entry.moodScore ?? 5,
      stressLevel: entry.stressLevel ?? 5,
      energyLevel: entry.energyLevel ?? 5,
      feelings: entry.feelings || [],
      journalEntry: entry.journalEntry || "",
    });

    setError("");
    setSuccess("");

    document
      .getElementById("mental-checkin-form")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this mental wellness entry?")) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/api/mental-wellness/${id}`);

      if (editingId === id) resetForm();

      setSuccess("Your entry has been deleted.");
      await loadEntries();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const sortedEntries = useMemo(
    () =>
      [...entries].sort((a, b) =>
        (a.date || "").localeCompare(b.date || "")
      ),
    [entries]
  );

  const latest = sortedEntries[sortedEntries.length - 1];

  const chartData = sortedEntries.map((entry) => ({
    date: entry.date?.slice(5) || "",
    mood: entry.moodScore,
    stress: entry.stressLevel,
    energy: entry.energyLevel,
  }));

  const average = (field) => {
    const values = entries
      .map((entry) => Number(entry[field]))
      .filter(Number.isFinite);

    if (!values.length) return "—";

    return (
      values.reduce((total, value) => total + value, 0) /
      values.length
    ).toFixed(1);
  };

  const latestMood = moodOptions.find(
    (mood) => mood.value === latest?.mood
  );

  return (
    <main className="mental-page">
      <section className="mental-hero">
        <div className="mental-hero-copy">
          <span className="mental-eyebrow">A SPACE TO FEEL</span>
          <h1>Your mind deserves <em>gentleness.</em></h1>
          <p>
            Pause for a moment. Notice what you are feeling.
            There is no right or wrong way to experience today.
          </p>
        </div>
        <div className="mental-hero-art">
          <Brain size={48} strokeWidth={1} />
          <span>A little space for you.</span>
        </div>
      </section>

      <section className="mental-welcome">
        <div>
          <span className="mental-eyebrow">YOUR LATEST CHECK-IN</span>
          <h2>
            {latest
              ? `${latestMood?.symbol || "🌸"} ${latestMood?.label || latest.mood}`
              : "Begin with how you feel."}
          </h2>
          <p>
            {latest
              ? `Last recorded on ${latest.date}. Your feelings deserve to be heard.`
              : "Your first check-in will appear here."}
          </p>
        </div>
        <Heart size={34} strokeWidth={1.2} />
      </section>

      <section className="mental-checkin" id="mental-checkin-form">
        <div className="mental-section-heading">
          <div>
            <span className="mental-eyebrow">01 / CHECK IN WITH YOURSELF</span>
            <h2>{editingId ? "Edit your reflection" : "How are you feeling today?"}</h2>
            <p>Take your time. This moment belongs to you.</p>
          </div>

          {editingId && (
            <button
              type="button"
              className="mental-cancel"
              onClick={resetForm}
            >
              <X size={16} /> Cancel
            </button>
          )}
        </div>

        <form className="mental-form" onSubmit={handleSubmit}>
          <label className="mental-date-label">
            Check-in date
            <input
              type="date"
              name="date"
              value={form.date}
              max={today()}
              onChange={updateField}
              required
            />
          </label>

          <div className="mental-field-title">
            Choose the feeling closest to yours
          </div>

          <div className="mental-mood-grid">
            {moodOptions.map((mood) => (
              <button
                type="button"
                key={mood.value}
                className={`mental-mood-option ${
                  form.mood === mood.value ? "selected" : ""
                }`}
                onClick={() =>
                  setForm((previous) => ({
                    ...previous,
                    mood: mood.value,
                  }))
                }
                aria-pressed={form.mood === mood.value}
              >
                <span>{mood.symbol}</span>
                <strong>{mood.label}</strong>
              </button>
            ))}
          </div>

          <div className="mental-rating-list">
            <RatingControl
              label="Mood"
              value={form.moodScore}
              onChange={(value) =>
                setForm((previous) => ({ ...previous, moodScore: value }))
              }
              description="How positive or balanced do you feel?"
            />

            <RatingControl
              label="Stress"
              value={form.stressLevel}
              onChange={(value) =>
                setForm((previous) => ({ ...previous, stressLevel: value }))
              }
              description="How much pressure are you experiencing?"
            />

            <RatingControl
              label="Energy"
              value={form.energyLevel}
              onChange={(value) =>
                setForm((previous) => ({ ...previous, energyLevel: value }))
              }
              description="How energised do you feel?"
            />
          </div>

          <div className="mental-field-title">
            What else are you feeling?
            <span>Select up to 10</span>
          </div>

          <div className="mental-feeling-list">
            {feelingOptions.map((feeling) => (
              <button
                type="button"
                key={feeling}
                className={`mental-feeling-chip ${
                  form.feelings.includes(feeling) ? "selected" : ""
                }`}
                onClick={() => toggleFeeling(feeling)}
                aria-pressed={form.feelings.includes(feeling)}
              >
                {feeling}
              </button>
            ))}
          </div>

          <label className="mental-journal-label">
            <span className="mental-field-title">
              <BookOpen size={18} /> A note from your heart
            </span>
            <textarea
              name="journalEntry"
              rows="6"
              maxLength="3000"
              placeholder="What is on your mind today? What made you smile? What felt difficult? Write freely — this is your space."
              value={form.journalEntry}
              onChange={updateField}
            />
            <span className="mental-character-count">
              {form.journalEntry.length}/3000 characters
            </span>
          </label>

          {error && <p className="mental-message error">{error}</p>}
          {success && <p className="mental-message success">{success}</p>}

          <button
            type="submit"
            className="mental-save-button"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : editingId
                ? "Update my reflection"
                : "Save my check-in"}
            <Plus size={17} />
          </button>
        </form>
      </section>

      <section className="mental-trends">
        <div className="mental-section-heading">
          <div>
            <span className="mental-eyebrow">02 / NOTICE YOUR PATTERNS</span>
            <h2>Your emotional landscape</h2>
            <p>Your check-ins over time, without judgement.</p>
          </div>
        </div>

        <div className="mental-average-grid">
          <article>
            <Smile size={20} />
            <span>Average mood</span>
            <strong>{average("moodScore")}<small>/10</small></strong>
          </article>
          <article>
            <Brain size={20} />
            <span>Average stress</span>
            <strong>{average("stressLevel")}<small>/10</small></strong>
          </article>
          <article>
            <Activity size={20} />
            <span>Average energy</span>
            <strong>{average("energyLevel")}<small>/10</small></strong>
          </article>
        </div>

        {entries.length > 0 ? (
          <div className="mental-chart-card">
            <div className="mental-chart-legend">
              <span><i className="mood-dot" /> Mood</span>
              <span><i className="stress-dot" /> Stress</span>
              <span><i className="energy-dot" /> Energy</span>
            </div>

            <div className="mental-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid stroke="#e3d7c9" strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "#8d8077", fontSize: 11 }}
                  />
                  <YAxis
                    domain={[0, 10]}
                    ticks={[0, 2, 4, 6, 8, 10]}
                    tick={{ fill: "#8d8077", fontSize: 11 }}
                  />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="mood"
                    name="Mood"
                    stroke="#9b594b"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    connectNulls
                  />
                  <Line
                    type="monotone"
                    dataKey="stress"
                    name="Stress"
                    stroke="#69735b"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    connectNulls
                  />
                  <Line
                    type="monotone"
                    dataKey="energy"
                    name="Energy"
                    stroke="#b18a57"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mental-chart-note">
              These are personal tracking scores, not a medical assessment.
            </p>
          </div>
        ) : (
          <div className="mental-empty-chart">
            Your trend chart will appear after you save your check-ins.
          </div>
        )}
      </section>

      <section className="mental-history">
        <div className="mental-section-heading">
          <div>
            <span className="mental-eyebrow">03 / YOUR PRIVATE SPACE</span>
            <h2>Past reflections</h2>
          </div>
          <button
            type="button"
            className="mental-refresh"
            onClick={loadEntries}
            disabled={loading}
            aria-label="Refresh mental wellness history"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {loading ? (
          <p className="mental-empty-history">Loading your reflections...</p>
        ) : entries.length === 0 ? (
          <div className="mental-empty-history">
            <BookOpen size={30} />
            <h3>Your story starts here.</h3>
            <p>Saved check-ins and journal entries will appear here.</p>
          </div>
        ) : (
          <div className="mental-history-list">
            {[...sortedEntries].reverse().map((entry) => {
              const mood = moodOptions.find(
                (option) => option.value === entry.mood
              );

              return (
                <article className="mental-history-card" key={entry.id}>
                  <div className="mental-history-top">
                    <div>
                      <span className="mental-history-date">{entry.date}</span>
                      <h3>
                        {mood?.symbol || "🌸"} {mood?.label || entry.mood}
                      </h3>
                    </div>
                    <div className="mental-history-actions">
                      <button
                        type="button"
                        onClick={() => handleEdit(entry)}
                        aria-label="Edit reflection"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(entry.id)}
                        aria-label="Delete reflection"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="mental-history-scores">
                    <span>Mood {entry.moodScore}/10</span>
                    <span>Stress {entry.stressLevel}/10</span>
                    <span>Energy {entry.energyLevel}/10</span>
                  </div>

                  {entry.feelings?.length > 0 && (
                    <div className="mental-history-feelings">
                      {entry.feelings.map((feeling) => (
                        <span key={feeling}>{feeling}</span>
                      ))}
                    </div>
                  )}

                  {entry.journalEntry && (
                    <p className="mental-history-journal">
                      {entry.journalEntry}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
