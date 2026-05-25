import { useEffect, useState } from "react";
import api from "../api";

export default function LoginRegister({ onLogin }) {
  const [trainers, setTrainers] = useState([]);
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    age: "",
    gender: "Male",
    trainer_id: "",
  });

  useEffect(() => {
    api.get("/trainers").then((res) => setTrainers(res.data)).catch(() => setTrainers([]));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        await api.post("/users", form);
      }
      const loginRes = await api.post("/users/login", {
        email: form.email,
        password: form.password,
      });
      localStorage.setItem("user_id", loginRes.data.user_id);
      onLogin(loginRes.data);
    } catch (err) {
      const serverMessage = err?.response?.data?.error;
      setError(serverMessage || "Unable to reach server/database. Check backend DB credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="glass auth-form" onSubmit={submit}>
        <h2>{isRegister ? "Create Account" : "Login"}</h2>
        {isRegister && (
          <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        )}
        <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input placeholder="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        {isRegister && (
          <>
            <input placeholder="Age" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
            <select value={form.trainer_id} onChange={(e) => setForm({ ...form, trainer_id: e.target.value })}>
              <option value="">Select Trainer</option>
              {trainers.map((t) => <option key={t.trainer_id} value={t.trainer_id}>{t.name}</option>)}
            </select>
          </>
        )}
        {error && <p style={{ color: "#ff8fb8", margin: 0 }}>{error}</p>}
        <button className="btn btn-green" type="submit" disabled={loading}>
          {loading ? "Please wait..." : isRegister ? "Register" : "Login"}
        </button>
        <button type="button" className="btn btn-outline" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "Switch to Login" : "Switch to Register"}
        </button>
      </form>
    </div>
  );
}
