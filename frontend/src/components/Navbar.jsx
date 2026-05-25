export default function Navbar({ user, onLogout }) {
  return (
    <header className="navbar glass">
      <h1>Welcome, {user?.name || "Athlete"}</h1>
      <button className="btn btn-pink" onClick={onLogout}>
        Logout
      </button>
    </header>
  );
}
