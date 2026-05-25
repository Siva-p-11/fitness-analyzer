import { useEffect, useMemo, useState } from "react";
import api from "../api";

export default function Workouts({ userId }) {
  const [workouts, setWorkouts] = useState([]);
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState({ workout_date: "", workout_type: "", duration_minutes: "", calories_burned: "" });

  const load = () => api.get(`/workouts/${userId}`).then((r) => setWorkouts(r.data));
  useEffect(() => { load(); }, [userId]);

  const submit = async (e) => {
    e.preventDefault();
    await api.post("/workouts", { ...form, user_id: userId });
    setForm({ workout_date: "", workout_type: "", duration_minutes: "", calories_burned: "" });
    load();
  };

  const filtered = useMemo(() => filter === "All" ? workouts : workouts.filter((w) => w.workout_type === filter), [workouts, filter]);
  const progress = Math.min(100, (filtered.reduce((a, b) => a + Number(b.calories_burned || 0), 0) / 5000) * 100);

  return <div className="page">
    <div className="glass form-card"><h3>Log Workout</h3>
      <form onSubmit={submit} className="form-grid">
        <input type="date" value={form.workout_date} onChange={(e) => setForm({ ...form, workout_date: e.target.value })} required />
        <input placeholder="Type" value={form.workout_type} onChange={(e) => setForm({ ...form, workout_type: e.target.value })} required />
        <input type="number" placeholder="Duration" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} required />
        <input type="number" placeholder="Calories" value={form.calories_burned} onChange={(e) => setForm({ ...form, calories_burned: e.target.value })} />
        <button className="btn btn-blue">Add Workout</button>
      </form>
    </div>
    <div className="glass"><select value={filter} onChange={(e) => setFilter(e.target.value)}><option>All</option>{[...new Set(workouts.map((w) => w.workout_type))].map((t) => <option key={t}>{t}</option>)}</select>
      <div className="progress"><div style={{ width: `${progress}%` }} /></div>
      <table><thead><tr><th>Date</th><th>Type</th><th>Duration</th><th>Calories</th></tr></thead><tbody>
        {filtered.map((w) => <tr key={w.workout_id}><td>{w.workout_date?.slice(0, 10)}</td><td>{w.workout_type}</td><td>{w.duration_minutes}</td><td>{w.calories_burned}</td></tr>)}
      </tbody></table>
    </div>
  </div>;
}
