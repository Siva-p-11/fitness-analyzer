export default function StatCard({ title, value, accent = "blue" }) {
  return (
    <div className={`stat-card glass border-${accent}`}>
      <p>{title}</p>
      <h3>{value}</h3>
    </div>
  );
}
