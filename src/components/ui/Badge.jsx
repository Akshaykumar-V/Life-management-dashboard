export default function Badge({ children, color, bg, className = '', size = 'sm' }) {
  const sizeClass = size === 'xs' ? 'text-[10px] px-1.5 py-0.5' : 'text-xs px-2.5 py-1';
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full whitespace-nowrap ${sizeClass} ${className}`}
      style={{
        background: bg || 'var(--bg-tertiary)',
        color: color || 'var(--text-secondary)',
      }}
    >
      {children}
    </span>
  );
}
