import { FaDumbbell, FaHeartbeat, FaAppleAlt, FaBullseye, FaUserMd, FaUsers } from "react-icons/fa";
import { IoFlash } from "react-icons/io5";
import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Dashboard", icon: <FaHeartbeat /> },
  { to: "/workouts", label: "Workouts", icon: <FaDumbbell /> },
  { to: "/diet", label: "Diet Log", icon: <FaAppleAlt /> },
  { to: "/goals", label: "Goals", icon: <FaBullseye /> },
  { to: "/bmi", label: "BMI Tracker", icon: <FaHeartbeat /> },
  { to: "/trainers", label: "Trainers", icon: <FaUsers /> },
  { to: "/medical", label: "Medical", icon: <FaUserMd /> },
];

export default function Sidebar() {
  return (
    <aside className="sidebar glass">
      <div className="brand">
        <FaDumbbell className="brand-icon" />
        <div>
          <h2>FitTrack Pro</h2>
          <p>
            <IoFlash className="flash" /> Physical Fitness Analyzer
          </p>
        </div>
      </div>
      <nav>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className="nav-link">
            {link.icon} {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
