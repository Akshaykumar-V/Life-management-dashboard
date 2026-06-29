import { Inbox } from 'lucide-react';

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
        style={{ background: 'var(--color-accent-muted)' }}
      >
        <Icon size={28} style={{ color: 'var(--color-accent)' }} strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
        {title || 'Nothing here yet'}
      </h3>
      <p className="text-sm max-w-xs mb-4" style={{ color: 'var(--text-muted)' }}>
        {description || 'Get started by adding your first item.'}
      </p>
      {action && action}
    </div>
  );
}
