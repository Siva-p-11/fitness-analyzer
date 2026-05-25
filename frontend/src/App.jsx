import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import api from "./api";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import BMITracker from "./pages/BMITracker";
import Dashboard from "./pages/Dashboard";
import DietLog from "./pages/DietLog";
import Goals from "./pages/Goals";
import LoginRegister from "./pages/LoginRegister";
import MedicalRecords from "./pages/MedicalRecords";
import Trainers from "./pages/Trainers";
import Workouts from "./pages/Workouts";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const id = localStorage.getItem("user_id");
    if (id) {
      api.get(`/users/${id}`).then((res) => setUser(res.data)).catch(() => localStorage.removeItem("user_id"));
    }
  }, []);

  const onLogout = () => {
    localStorage.removeItem("user_id");
    setUser(null);
  };

  if (!user) return <LoginRegister onLogin={setUser} />;

  return (
    <div className="layout">
      <Sidebar />
      <main className="main-area">
        <Navbar user={user} onLogout={onLogout} />
        <Routes>
          <Route path="/" element={<Dashboard userId={user.user_id} />} />
          <Route path="/workouts" element={<Workouts userId={user.user_id} />} />
          <Route path="/diet" element={<DietLog userId={user.user_id} />} />
          <Route path="/goals" element={<Goals userId={user.user_id} />} />
          <Route path="/bmi" element={<BMITracker userId={user.user_id} />} />
          <Route path="/trainers" element={<Trainers userId={user.user_id} />} />
          <Route path="/medical" element={<MedicalRecords userId={user.user_id} />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
