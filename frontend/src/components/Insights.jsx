
import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from "recharts";
import { api } from "../services/api";
import "./Insights.css";

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDefaultDates() {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 29);

  return {
    from: formatDate(from),
    to: formatDate(to)
  };
}

function displayValue(value, suffix = "") {
  if (value === null || value === undefined || value === "") {
    return "—";
  }
  return `${value}${suffix}`;
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div className="insights-section-heading">
      <span>{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function MetricCard({ label, value, detail }) {
  return (
    <article className="insights-metric-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}

export default function Insights() {
  const [dates, setDates] = useState(getDefaultDates);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadInsights(selectedDates = dates) {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        `/api/analytics/advanced?from=${selectedDates.from}&to=${selectedDates.to}`
      );

      setData(response?.data ?? response);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to load your advanced insights."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInsights();
  }, []);

  function handleDateChange(field, value) {
    setDates((previous) => ({
      ...previous,
      [field]: value
    }));
  }

  function handleApply() {
    if (!dates.from || !dates.to || dates.from > dates.to) {
      setError("Please select a valid date range.");
      return;
    }

    loadInsights(dates);
  }

  const index = data?.wellnessIndex;
  const components = index?.componentScores
    ? Object.entries(index.componentScores).map(([name, score]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        score
      }))
    : [];

  const trends = (data?.trends || []).map((item) => ({
    metric: item.metric,
    Previous: item.previousAverage ?? 0,
    Current: item.currentAverage ?? 0,
    direction: item.direction
  }));

  return (
    <main className="insights-page">
      <header className="insights-hero">
        <div>
          <span className="insights-eyebrow">THE PATTERNS WE NOTICE</span>
          <h1>Your wellbeing<br />has its own rhythm.</h1>
          <p>
            A closer look at the connections between your physical,
            mental and cycle wellness.
          </p>
        </div>

        <div className="insights-hero-note">
          <span>HERHARMONY</span>
          <strong>Understand your patterns.</strong>
          <p>Small observations. A clearer picture of your wellbeing.</p>
        </div>
      </header>

      <section className="insights-filter">
        <div>
          <label htmlFor="insights-from">From</label>
          <input
            id="insights-from"
            type="date"
            value={dates.from}
            max={dates.to}
            onChange={(e) => handleDateChange("from", e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="insights-to">To</label>
          <input
            id="insights-to"
            type="date"
            value={dates.to}
            max={formatDate(new Date())}
            min={dates.from}
            onChange={(e) => handleDateChange("to", e.target.value)}
          />
        </div>

        <button type="button" onClick={handleApply} disabled={loading}>
          {loading ? "Loading..." : "Explore my patterns"}
        </button>
      </section>

      {loading && (
        <div className="insights-message">
          Gathering your wellness records...
        </div>
      )}

      {!loading && error && (
        <div className="insights-error">
          <p>{error}</p>
          <button type="button" onClick={() => loadInsights()}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <>
          <section className="insights-index-section">
            <SectionHeading
              eyebrow="01 / YOUR OVERALL PICTURE"
              title="Holistic wellness index"
              description="An indicative score calculated from the measurements you have recorded."
            />

            <div className="insights-index-layout">
              <div className="insights-score-card">
                <span>Your wellness index</span>
                <strong>
                  {index?.score ?? "—"}
                  {index?.score !== null && index?.score !== undefined && (
                    <small>/100</small>
                  )}
                </strong>
                <span className="insights-level">
                  {index?.level?.replaceAll("_", " ") || "Not enough data"}
                </span>
                <p>{index?.explanation}</p>
              </div>

              <div className="insights-component-card">
                <h3>Your recorded components</h3>

                {components.length > 0 ? (
                  components.map((item) => (
                    <div className="insights-component-row" key={item.name}>
                      <div>
                        <span>{item.name}</span>
                        <strong>{item.score}/100</strong>
                      </div>
                      <div className="insights-progress-track">
                        <div
                          className="insights-progress-fill"
                          style={{ width: `${item.score}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="insights-empty">
                    Add physical and mental wellness records to see your
                    component scores.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="insights-section">
            <SectionHeading
              eyebrow="02 / CONNECTIONS"
              title="How your habits relate"
              description="These comparisons look for relationships between measurements recorded on matching dates."
            />

            <div className="insights-correlation-grid">
              {(data.correlations || []).map((item, i) => (
                <article className="insights-correlation-card" key={`${item.firstMetric}-${item.secondMetric}-${i}`}>
                  <span>{item.firstMetric} × {item.secondMetric}</span>
                  <strong>
                    {displayValue(item.coefficient)}
                  </strong>
                  <small>{item.strength?.replaceAll("_", " ")}</small>
                  <p>{item.interpretation}</p>
                  <div className="insights-evidence">
                    Based on {item.matchedDays} matching days
                  </div>
                </article>
              ))}
            </div>
            <p className="insights-disclaimer">
              Correlation does not mean causation. These patterns are
              observations from your records, not medical conclusions.
            </p>
          </section>

          <section className="insights-section">
            <SectionHeading
              eyebrow="03 / CYCLE & WELLNESS"
              title="Your cycle patterns"
              description="A comparison of wellness measurements on recorded period days and other recorded days."
            />

            <div className="insights-cycle-grid">
              {(data.cyclePatterns || []).map((item) => (
                <article className="insights-cycle-card" key={item.cycleDayGroup}>
                  <span>
                    {item.cycleDayGroup === "RECORDED_PERIOD_DAYS"
                      ? "Recorded period days"
                      : "Other recorded days"}
                  </span>
                  <strong>{item.matchedDays}</strong>
                  <small>Days with recorded measurements</small>

                  <dl>
                    <div>
                      <dt>Average mood</dt>
                      <dd>{displayValue(item.averageMoodScore, "/10")}</dd>
                    </div>
                    <div>
                      <dt>Average energy</dt>
                      <dd>{displayValue(item.averageEnergyLevel, "/10")}</dd>
                    </div>
                    <div>
                      <dt>Average stress</dt>
                      <dd>{displayValue(item.averageStressLevel, "/10")}</dd>
                    </div>
                    <div>
                      <dt>Average sleep</dt>
                      <dd>{displayValue(item.averageSleepHours, " hrs")}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>

            <p className="insights-disclaimer">
              This comparison uses only the period dates you recorded.
              It does not estimate ovulation or assume a standard cycle length.
            </p>
          </section>

          <section className="insights-section">
            <SectionHeading
              eyebrow="04 / OVER TIME"
              title="Your wellness trends"
              description="Compare your selected period with the immediately preceding period of equal length."
            />

            {trends.length > 0 ? (
              <>
                <div className="insights-chart-card">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={trends}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="metric" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="Previous" fill="#b8a69a" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="Current" fill="#9b594b" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="insights-trend-list">
                  {data.trends.map((item) => (
                    <article className="insights-trend-row" key={item.metric}>
                      <div>
                        <strong>{item.metric}</strong>
                        <span>
                          Previous: {displayValue(item.previousAverage)}
                          {" · "}
                          Current: {displayValue(item.currentAverage)}
                        </span>
                      </div>
                      <div className="insights-trend-result">
                        <strong>{item.changePercentage == null
                          ? "—"
                          : `${item.changePercentage}%`}
                        </strong>
                        <span>{item.direction?.replaceAll("_", " ")}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <p className="insights-empty">No trend data is available yet.</p>
            )}
          </section>

          <section className="insights-section">
            <SectionHeading
              eyebrow="05 / PERSONAL NOTES"
              title="Observations from your records"
              description="Small patterns identified by HerHarmony's rule-based analysis."
            />

            <div className="insights-observations">
              {(data.observations || []).map((item, i) => (
                <article className="insights-observation-card" key={`${item.title}-${i}`}>
                  <span>{item.category?.replaceAll("_", " ")}</span>
                  <h3>{item.title}</h3>
                  <p>{item.message}</p>
                  <small>{item.evidence}</small>
                </article>
              ))}
            </div>
          </section>

          <section className="insights-record-summary">
            <MetricCard
              label="Physical records"
              value={data.physicalRecords ?? 0}
              detail="Entries in this date range"
            />
            <MetricCard
              label="Mental records"
              value={data.mentalRecords ?? 0}
              detail="Entries in this date range"
            />
            <MetricCard
              label="Cycle records"
              value={data.cycleRecords ?? 0}
              detail="Periods starting in this date range"
            />
          </section>

          <footer className="insights-footer-note">
            HerHarmony insights are generated from the information you
            record. They are intended for wellness awareness and are not
            a diagnosis or substitute for professional healthcare advice.
          </footer>
        </>
      )}
    </main>
  );
}
