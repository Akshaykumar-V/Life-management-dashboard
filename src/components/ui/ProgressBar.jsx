export default function ProgressBar({ value = 0, max = 100, color, height = 6, className = '' }) {
  const percent = Math.min(Math.max((value / max) * 100, 0), 100);
  return (
    <div
      className={`w-full rounded-full overflow-hidden ${className}`}
      style={{ background: 'var(--bg-tertiary)', height }}
    >
      <div
        className="h-full rounded-full transition-all duration-500 ease-out"
        style={{
          width: `${percent}%`,
          background: color || 'var(--color-accent)',
        }}
      />
    </div>
  );
}
