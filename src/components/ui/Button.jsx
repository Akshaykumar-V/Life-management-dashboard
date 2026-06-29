const variants = {
  primary: {
    background: 'var(--color-accent)',
    color: '#FFFFFF',
    border: 'none',
    hoverBg: 'var(--color-accent-hover)',
  },
  secondary: {
    background: 'var(--bg-tertiary)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-color)',
    hoverBg: 'var(--bg-hover)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-secondary)',
    border: 'none',
    hoverBg: 'var(--bg-hover)',
  },
  danger: {
    background: 'var(--color-danger-muted)',
    color: 'var(--color-danger)',
    border: 'none',
    hoverBg: 'rgba(239,68,68,0.2)',
  },
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm',
};

export default function Button({
  children, variant = 'primary', size = 'md', className = '',
  onClick, disabled = false, type = 'button', style = {}, ...props
}) {
  const v = variants[variant] || variants.primary;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        inline-flex items-center justify-center gap-2 font-medium
        rounded-lg cursor-pointer transition-all duration-150
        ${sizes[size]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
      style={{
        background: v.background,
        color: v.color,
        border: v.border,
        ...style,
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.background = v.hoverBg;
      }}
      onMouseLeave={(e) => {
        if (!disabled) e.currentTarget.style.background = v.background;
      }}
      {...props}
    >
      {children}
    </button>
  );
}
