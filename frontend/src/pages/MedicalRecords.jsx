import { useEffect, useState } from "react";
import api from "../api";

export default function MedicalRecords({ userId }) {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState({
    condition_name: "",
    diagnosis_date: "",
    doctor_name: "",
    treatment_details: "",
    contact_info: "",
  });
  const load = () => api.get(`/medical/${userId}`).then((r) => setRows(r.data));
  useEffect(() => { load(); }, [userId]);
  const submit = async (e) => {
    e.preventDefault();
    await api.post("/medical", { ...form, user_id: userId });
    setForm({ condition_name: "", diagnosis_date: "", doctor_name: "", treatment_details: "", contact_info: "" });
    load();
  };
  return <div className="page"><div className="glass form-card"><h3>Add Medical Record</h3><form className="form-grid" onSubmit={submit}>
    <input placeholder="Condition" value={form.condition_name} onChange={(e) => setForm({ ...form, condition_name: e.target.value })} required />
    <input type="date" value={form.diagnosis_date} onChange={(e) => setForm({ ...form, diagnosis_date: e.target.value })} />
    <input placeholder="Doctor" value={form.doctor_name} onChange={(e) => setForm({ ...form, doctor_name: e.target.value })} />
    <input placeholder="Treatment details" value={form.treatment_details} onChange={(e) => setForm({ ...form, treatment_details: e.target.value })} />
    <input placeholder="Contact info" value={form.contact_info} onChange={(e) => setForm({ ...form, contact_info: e.target.value })} />
    <button className="btn btn-pink">Add</button></form></div>
    <div className="glass"><table><thead><tr><th>Condition</th><th>Diagnosis Date</th><th>Doctor</th><th>Treatment</th></tr></thead><tbody>
      {rows.map((r) => <tr key={r.record_id}><td>{r.condition_name}</td><td>{r.diagnosis_date?.slice(0,10)}</td><td>{r.doctor_name}</td><td>{r.treatment_details}</td></tr>)}
    </tbody></table></div></div>;
}
