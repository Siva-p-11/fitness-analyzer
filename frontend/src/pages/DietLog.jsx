import { useEffect, useMemo, useState } from "react";
import api from "../api";

export default function DietLog({ userId }) {
  const [diet, setDiet] = useState([]);
  const [form, setForm] = useState({ date: "", meal_type: "", food_item: "", calories: "" });
  const load = () => api.get(`/diet/${userId}`).then((r) => setDiet(r.data));
  useEffect(() => { load(); }, [userId]);
  const submit = async (e) => {
    e.preventDefault();
    await api.post("/diet", { ...form, user_id: userId });
    setForm({ date: "", meal_type: "", food_item: "", calories: "" });
    load();
  };
  const today = new Date().toISOString().slice(0, 10);
  const dailyTotal = useMemo(() => diet.filter((d) => d.date?.slice(0, 10) === today).reduce((a, b) => a + Number(b.calories || 0), 0), [diet, today]);
  const percent = Math.min((dailyTotal / 2000) * 100, 100);
  return <div className="page"><div className="glass form-card"><h3>Add Diet Entry</h3><form onSubmit={submit} className="form-grid">
    <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
    <input placeholder="Meal Type" value={form.meal_type} onChange={(e) => setForm({ ...form, meal_type: e.target.value })} required />
    <input placeholder="Food Item" value={form.food_item} onChange={(e) => setForm({ ...form, food_item: e.target.value })} />
    <input type="number" placeholder="Calories" value={form.calories} onChange={(e) => setForm({ ...form, calories: e.target.value })} />
    <button className="btn btn-green">Add Entry</button></form></div>
    <div className="glass"><p>Daily Calories: {dailyTotal} / 2000</p><div className="progress green"><div style={{ width: `${percent}%` }} /></div>
      <table><thead><tr><th>Date</th><th>Meal</th><th>Food</th><th>Calories</th></tr></thead><tbody>
        {diet.map((d) => <tr key={d.diet_id}><td>{d.date?.slice(0, 10)}</td><td>{d.meal_type}</td><td>{d.food_item}</td><td>{d.calories}</td></tr>)}
      </tbody></table></div></div>;
}
