import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import EmptyState from '../components/ui/EmptyState';
import { generateId } from '../utils/constants';
import { Plus, Link2, Trash2, Edit2, ExternalLink, FolderOpen, Globe } from 'lucide-react';

export default function QuickLinks() {
  const [links, setLinks] = useLocalStorage('lifetrack_links', []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [form, setForm] = useState({ title: '', url: '', category: 'General' });

  const categories = useMemo(() => {
    const cats = new Set(links.map(l => l.category).filter(Boolean));
    cats.add('General');
    return [...cats].sort();
  }, [links]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return links;
    return links.filter(l => l.category === selectedCategory);
  }, [links, selectedCategory]);

  const grouped = useMemo(() => {
    const groups = {};
    filtered.forEach(l => {
      const cat = l.category || 'General';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(l);
    });
    return groups;
  }, [filtered]);

  const getFaviconUrl = (url) => {
    try {
      const domain = new URL(url).hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    } catch {
      return null;
    }
  };

  const openAdd = () => {
    setEditingLink(null);
    setForm({ title: '', url: '', category: selectedCategory === 'all' ? 'General' : selectedCategory });
    setModalOpen(true);
  };

  const openEdit = (link) => {
    setEditingLink(link);
    setForm({ title: link.title, url: link.url, category: link.category || 'General' });
    setModalOpen(true);
  };

  const saveLink = () => {
    if (!form.title.trim() || !form.url.trim()) return;
    let url = form.url;
    if (!url.startsWith('http://') && !url.startsWith('https://')) url = 'https://' + url;
    if (editingLink) {
      setLinks(links.map(l => l.id === editingLink.id ? { ...l, title: form.title, url, category: form.category } : l));
    } else {
      setLinks([...links, { id: generateId(), title: form.title, url, category: form.category }]);
    }
    setModalOpen(false);
  };

  const deleteLink = (id) => setLinks(links.filter(l => l.id !== id));

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Quick Links</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {links.length} bookmark{links.length !== 1 ? 's' : ''} saved
          </p>
        </div>
        <Button onClick={openAdd} size="sm"><Plus size={16} /> Add Link</Button>
      </div>

      {/* Category pills */}
      {categories.length > 1 && (
        <div className="flex gap-2 mb-5 flex-wrap">
          <button
            onClick={() => setSelectedCategory('all')}
            className="px-3 py-1.5 rounded-full text-xs font-medium border-0 cursor-pointer transition-all"
            style={{
              background: selectedCategory === 'all' ? 'var(--color-accent)' : 'var(--bg-tertiary)',
              color: selectedCategory === 'all' ? 'white' : 'var(--text-secondary)',
            }}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="px-3 py-1.5 rounded-full text-xs font-medium border-0 cursor-pointer transition-all"
              style={{
                background: selectedCategory === cat ? 'var(--color-accent)' : 'var(--bg-tertiary)',
                color: selectedCategory === cat ? 'white' : 'var(--text-secondary)',
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {links.length === 0 ? (
        <EmptyState
          icon={Link2}
          title="No bookmarks yet"
          description="Save your frequently visited links for quick access."
          action={<Button size="sm" onClick={openAdd}><Plus size={14} /> Add Link</Button>}
        />
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([category, catLinks]) => (
            <div key={category}>
              <h2 className="text-xs font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5"
                style={{ color: 'var(--text-muted)' }}>
                <FolderOpen size={12} /> {category}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {catLinks.map(link => {
                  const favicon = getFaviconUrl(link.url);
                  return (
                    <Card key={link.id} hover className="group" style={{ padding: '14px 16px' }}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 no-underline"
                        style={{ color: 'inherit' }}
                      >
                        {favicon ? (
                          <img src={favicon} alt="" className="w-5 h-5 rounded flex-shrink-0"
                            onError={(e) => e.target.style.display = 'none'} />
                        ) : (
                          <Globe size={16} style={{ color: 'var(--text-muted)' }} className="flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                            {link.title}
                          </div>
                          <div className="text-[10px] truncate" style={{ color: 'var(--text-muted)' }}>
                            {link.url.replace(/https?:\/\//, '').replace(/\/$/, '')}
                          </div>
                        </div>
                        <ExternalLink size={12} style={{ color: 'var(--text-muted)' }} className="flex-shrink-0" />
                      </a>
                      {/* Edit/delete on hover */}
                      <div className="flex gap-1 mt-2 pt-2 border-t opacity-0 group-hover:opacity-100 transition-opacity"
                        style={{ borderColor: 'var(--border-color)' }}>
                        <button onClick={(e) => { e.preventDefault(); openEdit(link); }}
                          className="p-1 rounded border-0 cursor-pointer text-[10px] flex items-center gap-1"
                          style={{ background: 'transparent', color: 'var(--text-muted)' }}>
                          <Edit2 size={10} /> Edit
                        </button>
                        <button onClick={(e) => { e.preventDefault(); deleteLink(link.id); }}
                          className="p-1 rounded border-0 cursor-pointer text-[10px] flex items-center gap-1"
                          style={{ background: 'transparent', color: 'var(--text-muted)' }}>
                          <Trash2 size={10} /> Remove
                        </button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingLink ? 'Edit Link' : 'Add Bookmark'} maxWidth="440px">
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="GitHub" required id="link-title" />
          <Input label="URL" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })}
            placeholder="https://github.com" required id="link-url" />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
            options={[...categories, { value: '__new', label: '+ New Category' }]}
            id="link-category" />
          {form.category === '__new' && (
            <Input label="New Category Name" value=""
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="e.g., Development" id="link-new-cat" />
          )}
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={saveLink}>{editingLink ? 'Save' : 'Add Bookmark'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
