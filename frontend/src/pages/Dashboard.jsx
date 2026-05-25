import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api";
import StatCard from "../components/StatCard";
import LoadingSkeleton from "../components/LoadingSkeleton";

export default function Dashboard({ userId }) {
  const [stats, setStats] = useState(null);
  const [workouts, setWorkouts] = useState([]);

  useEffect(() => {
    Promise.all([api.get(`/stats/${userId}`), api.get(`/workouts/${userId}`)]).then(([s, w]) => {
      setStats(s.data);
      setWorkouts(w.data);
    });
  }, [userId]);

  const lineData = useMemo(
    () =>
      [...workouts]
        .slice(0, 7)
        .reverse()
        .map((w) => ({ date: w.workout_date, calories: Number(w.calories_burned || 0) })),
    [workouts]
  );

  const barData = useMemo(() => {
    const byType = workouts.reduce((acc, w) => {
      acc[w.workout_type] = (acc[w.workout_type] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(byType).map(([type, count]) => ({ type, count }));
  }, [workouts]);

  if (!stats) return <LoadingSkeleton />;

  return (
    <div className="page">
      <section className="hero glass">
        <h2>Performance Pulse</h2>
      </section>
      <div className="stats-grid">
        <StatCard title="Total Workouts" value={stats.total_workouts} />
        <StatCard title="Avg Calories Burned" value={stats.avg_calories_burned.toFixed(2)} accent="green" />
        <StatCard title="Total Duration (mins)" value={stats.total_duration} accent="pink" />
        <StatCard title="Latest BMI" value={stats.latest_bmi ?? "N/A"} accent="green" />
      </div>
      <div className="charts-grid">
        <div className="glass chart-card">
          <h3>Calories Trend (Last 7 Workouts)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2f5f" />
              <XAxis dataKey="date" stroke="#9db3ff" />
              <YAxis stroke="#9db3ff" />
              <Tooltip />
              <Line type="monotone" dataKey="calories" stroke="#00CFFF" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="glass chart-card">
          <h3>Workout Type Breakdown</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2a2f5f" />
              <XAxis dataKey="type" stroke="#9db3ff" />
              <YAxis stroke="#9db3ff" />
              <Tooltip />
              <Bar dataKey="count" fill="#39FF14" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
