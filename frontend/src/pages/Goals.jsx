import { useEffect, useState } from "react";
import api from "../api";

export default function Goals({ userId }) {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState({ goal_type: "", target_value: "", start_date: "", end_date: "" });
  const load = () => api.get(`/goals/${userId}`).then((r) => setGoals(r.data));
  useEffect(() => { load(); }, [userId]);
  const submit = async (e) => {
    e.preventDefault();
    await api.post("/goals", { ...form, user_id: userId, status: "Ongoing" });
    setForm({ goal_type: "", target_value: "", start_date: "", end_date: "" });
    load();
  };
  const complete = async (id) => { await api.put(`/goals/${id}`, { status: "Completed" }); load(); };
  return <div className="page"><div className="glass form-card"><h3>Set New Goal</h3><form onSubmit={submit} className="form-grid">
    <input placeholder="Goal Type" value={form.goal_type} onChange={(e) => setForm({ ...form, goal_type: e.target.value })} required />
    <input type="number" placeholder="Target Value" value={form.target_value} onChange={(e) => setForm({ ...form, target_value: e.target.value })} required />
    <input type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
    <input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
    <button className="btn btn-blue">Add Goal</button></form></div>
    <div className="cards-grid">{goals.map((g) => <div key={g.goal_id} className="glass goal-card"><h4>{g.goal_type}</h4><p>Target: {g.target_value}</p><p>{g.start_date?.slice(0,10)} - {g.end_date?.slice(0,10)}</p>
      <span className={`badge ${String(g.status || "Ongoing").toLowerCase()}`}>{g.status}</span>
      {g.status !== "Completed" && <button className="btn btn-green" onClick={() => complete(g.goal_id)}>Mark Completed</button>}</div>)}</div></div>;
}
