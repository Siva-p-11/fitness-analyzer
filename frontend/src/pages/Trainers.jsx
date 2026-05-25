import { useEffect, useState } from "react";
import { FaStar } from "react-icons/fa";
import api from "../api";

export default function Trainers({ userId }) {
  const [trainers, setTrainers] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [form, setForm] = useState({ trainer_id: "", feedback_date: "", rating: 5, feedback_text: "" });
  const load = () =>
    Promise.all([api.get("/trainers"), api.get(`/feedback/${userId}`)]).then(([t, f]) => {
      setTrainers(t.data);
      setFeedback(f.data);
    });
  useEffect(() => { load(); }, [userId]);
  const submit = async (e) => {
    e.preventDefault();
    await api.post("/feedback", { ...form, user_id: userId });
    setForm({ trainer_id: "", feedback_date: "", rating: 5, feedback_text: "" });
    load();
  };
  return <div className="page"><div className="cards-grid">{trainers.map((t) => <div key={t.trainer_id} className="glass"><h4>{t.name}</h4><p>{t.specialization}</p><p>{t.experience_years} years</p><p>{t.contact_info}</p></div>)}</div>
    <div className="glass form-card"><h3>Give Feedback</h3><form className="form-grid" onSubmit={submit}>
      <select value={form.trainer_id} onChange={(e) => setForm({ ...form, trainer_id: e.target.value })} required><option value="">Select trainer</option>{trainers.map((t) => <option key={t.trainer_id} value={t.trainer_id}>{t.name}</option>)}</select>
      <input type="date" value={form.feedback_date} onChange={(e) => setForm({ ...form, feedback_date: e.target.value })} required />
      <div className="stars">{[1,2,3,4,5].map((s) => <FaStar key={s} className={Number(form.rating) >= s ? "on" : ""} onClick={() => setForm({ ...form, rating: s })} />)}</div>
      <input placeholder="Feedback" value={form.feedback_text} onChange={(e) => setForm({ ...form, feedback_text: e.target.value })} />
      <button className="btn btn-green">Submit</button>
    </form></div>
    <div className="glass"><h3>Received Feedback</h3>{feedback.map((f) => <p key={f.feedback_id}>{f.feedback_date?.slice(0,10)} - {f.trainer_name} ({f.rating}/5): {f.feedback_text}</p>)}</div></div>;
}
