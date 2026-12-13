type StatsCardProps = {
  label: string;
  value: string | number;
  color?: string;
};

export default function StatsCard({ label, value, color }: StatsCardProps) {
  return (
    <div className="card">
      <div className="stat-label">{label}</div>
      <div className="stat-value" style={{ color: color }}>
        {value}
      </div>
    </div>
  );
}
