
import { useEffect, useState } from "react";
import {
  Activity,
  Droplets,
  Footprints,
  Moon,
  Heart,
  Brain,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { api } from "../services/api";

function displayValue(value, suffix = "") {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) {
    return "—";
  }

  return `${Number(number.toFixed(1)).toLocaleString()}${suffix}`;
}

function MetricCard({ icon: Icon, label, value, detail }) {
  return (
    <article className="dash-metric">
      <div className="dash-metric-top">
        <span>{label}</span>
        <Icon size={19} strokeWidth={1.5} />
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function DashboardOverview({ user }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/api/analytics/dashboard");
      setData(response);
    } catch (err) {
      setError(err.message || "Unable to load your wellness overview.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const physical = data?.physical;
  const mental = data?.mental;
  const cycle = data?.cycle;

  const moodDistribution = Object.entries(
    mental?.moodDistribution || {}
  ).map(([mood, count]) => ({
    mood: mood.charAt(0) + mood.slice(1).toLowerCase(),
    count: Number(count),
  }));

  const latestPeriod = cycle?.latestPeriodStartDate
    ? new Date(`${cycle.latestPeriodStartDate}T00:00:00`)
        .toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
    : "No period record yet";

  return (
    <section className="dashboard-overview">
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            YOUR PERSONAL WELLNESS REPORT
          </span>

          <h2>
            A little closer<br />
            <em>to understanding you.</em>
          </h2>

          <p>
            {user?.fullName
              ? `Welcome back, ${user.fullName}. Here's a look at your recorded wellbeing for 30 days.`
              : "A gentle overview of your wellness journey."}
          </p>
        </div>

        <button
          className="dashboard-refresh"
          onClick={loadDashboard}
          disabled={loading}
          type="button"
        >
          <RefreshCw size={15} />
          REFRESH
        </button>
      </div>

      {loading && (
        <div className="dashboard-message">
          <span className="dashboard-loader" />
          Gathering your wellness records...
        </div>
      )}

      {!loading && error && (
        <div className="dashboard-message dashboard-error">
          <p>{error}</p>
          <button type="button" onClick={loadDashboard}>
            Try again <RefreshCw size={14} />
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <>
          <div className="dashboard-date">
            <CalendarDays size={15} />
            REPORT GENERATED:{" "}
            {data.generatedAt
              ? new Date(`${data.generatedAt}T00:00:00`).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  }
                )
              : "DATE UNAVAILABLE"}
          </div>

          <div className="dashboard-metrics">
            <MetricCard
              icon={Footprints}
              label="AVERAGE STEPS"
              value={displayValue(physical?.averageSteps)}
              detail={`${physical?.totalRecords ?? 0} physical records`}
            />

            <MetricCard
              icon={Droplets}
              label="AVERAGE WATER"
              value={displayValue(physical?.averageWaterMl, " ml")}
              detail="Recorded daily average"
            />

            <MetricCard
              icon={Moon}
              label="AVERAGE SLEEP"
              value={displayValue(physical?.averageSleepHours, " hrs")}
              detail="Recorded daily average"
            />

            <MetricCard
              icon={Activity}
              label="ACTIVE MINUTES"
              value={displayValue(physical?.averageActiveMinutes, " min")}
              detail="Recorded daily average"
            />
          </div>

          <div className="dashboard-middle">
            <article className="dashboard-panel mental-panel">
              <div className="dashboard-panel-heading">
                <div>
                  <span>THE INNER WORLD</span>
                  <h3>Mental wellbeing</h3>
                </div>
                <Brain size={22} />
              </div>

              {mental?.totalRecords > 0 ? (
                <>
                  <div className="mental-score-grid">
                    <div>
                      <strong>{displayValue(mental.averageMoodScore)}</strong>
                      <span>Average mood / 10</span>
                    </div>
                    <div>
                      <strong>{displayValue(mental.averageStressLevel)}</strong>
                      <span>Average stress</span>
                    </div>
                    <div>
                      <strong>{displayValue(mental.averageEnergyLevel)}</strong>
                      <span>Average energy</span>
                    </div>
                  </div>

                  <div className="mood-chart-heading">
                    <span>YOUR MOOD DISTRIBUTION</span>
                  </div>

                  {moodDistribution.length > 0 ? (
                    <div className="mood-chart">
                      <ResponsiveContainer width="100%" height={190}>
                        <BarChart
                          data={moodDistribution}
                          margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                        >
                          <CartesianGrid
                            stroke="#ded2c5"
                            strokeDasharray="3 3"
                            vertical={false}
                          />
                          <XAxis
                            dataKey="mood"
                            tick={{ fill: "#8d8077", fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            allowDecimals={false}
                            tick={{ fill: "#8d8077", fontSize: 10 }}
                            axisLine={false}
                            tickLine={false}
                          />
                          <Tooltip />
                          <Bar
                            dataKey="count"
                            name="Entries"
                            fill="#9b594b"
                            radius={[5, 5, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <p className="dashboard-empty">
                      Mood distribution will appear as you add check-ins.
                    </p>
                  )}
                </>
              ) : (
                <p className="dashboard-empty">
                  No mental wellness entries yet. Your mood and energy
                  summaries will appear here after your first check-in.
                </p>
              )}
            </article>

            <article className="dashboard-panel cycle-panel">
              <div className="dashboard-panel-heading">
                <div>
                  <span>BODY AWARENESS</span>
                  <h3>Your cycle records</h3>
                </div>
                <Heart size={22} />
              </div>

              <div className="cycle-stat">
                <strong>{cycle?.totalRecords ?? 0}</strong>
                <span>Total cycle records</span>
              </div>

              <div className="cycle-stat">
                <strong>{cycle?.completedPeriods ?? 0}</strong>
                <span>Completed periods</span>
              </div>

              <div className="cycle-latest">
                <span>LATEST PERIOD START</span>
                <strong>{latestPeriod}</strong>
              </div>

              <p className="cycle-note">
                Your records help you understand your own patterns.
                This overview does not predict your next period.
              </p>
            </article>
          </div>

          <article className="dashboard-insights">
            <div className="dashboard-panel-heading">
              <div>
                <span>NOTES FROM YOUR RECORDS</span>
                <h3>Little things to notice</h3>
              </div>
              <Heart size={21} />
            </div>

            {data.insights?.length > 0 ? (
              <ul>
                {data.insights.map((insight, index) => (
                  <li key={`${index}-${insight}`}>{insight}</li>
                ))}
              </ul>
            ) : (
              <p className="dashboard-empty">
                Your personal insights will appear here as you record more
                wellness information.
              </p>
            )}
          </article>
        </>
      )}

      {!loading && !error && !data && (
        <div className="dashboard-message">
          No dashboard information is available yet.
        </div>
      )}
    </section>
  );
}

export default DashboardOverview;
