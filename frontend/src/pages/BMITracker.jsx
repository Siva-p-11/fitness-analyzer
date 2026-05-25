import { useEffect, useMemo, useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api";

const category = (bmi) => (bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese");

export default function BMITracker({ userId }) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({ date: "", height: "", weight: "" });
  const load = () => api.get(`/bmi/${userId}`).then((r) => setRows(r.data));
  useEffect(() => { load(); }, [userId]);
  const submit = async (e) => {
    e.preventDefault();
    await api.post("/bmi", { ...form, user_id: userId });
    setForm({ date: "", height: "", weight: "" });
    load();
  };
  const latest = rows[0]?.bmi_value;
  const data = useMemo(() => [...rows].reverse().map((r) => ({ date: r.date?.slice(0, 10), bmi: Number(r.bmi_value) })), [rows]);
  return <div className="page"><div className="glass form-card"><h3>Add BMI Record</h3><form className="form-grid" onSubmit={submit}>
    <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
    <input type="number" step="0.01" placeholder="Height (m)" value={form.height} onChange={(e) => setForm({ ...form, height: e.target.value })} required />
    <input type="number" step="0.01" placeholder="Weight (kg)" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} required />
    <button className="btn btn-pink">Add BMI</button></form>{latest && <p className="bmi-indicator">{latest} - {category(Number(latest))}</p>}</div>
    <div className="glass chart-card"><h3>BMI Trend</h3><ResponsiveContainer width="100%" height={240}><LineChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#2a2f5f" /><XAxis dataKey="date" stroke="#9db3ff" /><YAxis stroke="#9db3ff" /><Tooltip /><Line type="monotone" dataKey="bmi" stroke="#FF2D78" strokeWidth={3} /></LineChart></ResponsiveContainer>
    <table><thead><tr><th>Date</th><th>Height</th><th>Weight</th><th>BMI</th></tr></thead><tbody>{rows.map((r) => <tr key={r.bmi_id}><td>{r.date?.slice(0, 10)}</td><td>{r.height}</td><td>{r.weight}</td><td>{r.bmi_value}</td></tr>)}</tbody></table></div></div>;
}
