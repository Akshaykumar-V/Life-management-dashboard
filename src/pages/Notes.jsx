import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useDebounce } from '../hooks/useDebounce';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input, { Textarea } from '../components/ui/Input';
import Select from '../components/ui/Select';
import SearchBar from '../components/ui/SearchBar';
import EmptyState from '../components/ui/EmptyState';
import { generateId } from '../utils/constants';
import { formatRelative } from '../utils/dates';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Plus, Trash2, Edit2, FolderOpen, FileText, Search,
  Eye, PenLine, X, ChevronRight, FolderPlus, Tag
} from 'lucide-react';

export default function Notes() {
  const [notes, setNotes] = useLocalStorage('lifetrack_notes', []);
  const [selectedNote, setSelectedNote] = useState(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search);
  const [selectedFolder, setSelectedFolder] = useState('all');
  const [showEditor, setShowEditor] = useState(false);
  const [preview, setPreview] = useState(false);
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [editForm, setEditForm] = useState({ title: '', content: '', folder: 'General', tags: '' });

  const folders = useMemo(() => {
    const f = new Set(notes.map(n => n.folder).filter(Boolean));
    f.add('General');
    return [...f].sort();
  }, [notes]);

  const filtered = useMemo(() => {
    return notes.filter(n => {
      if (selectedFolder !== 'all' && n.folder !== selectedFolder) return false;
      if (debouncedSearch) {
        const q = debouncedSearch.toLowerCase();
        return n.title?.toLowerCase().includes(q) || n.content?.toLowerCase().includes(q);
      }
      return true;
    }).sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  }, [notes, selectedFolder, debouncedSearch]);

  const openNew = () => {
    setEditForm({ title: '', content: '', folder: selectedFolder === 'all' ? 'General' : selectedFolder, tags: '' });
    setSelectedNote(null);
    setShowEditor(true);
    setPreview(false);
  };

  const openEdit = (note) => {
    setSelectedNote(note);
    setEditForm({
      title: note.title || '',
      content: note.content || '',
      folder: note.folder || 'General',
      tags: (note.tags || []).join(', '),
    });
    setShowEditor(true);
    setPreview(false);
  };

  const saveNote = () => {
    if (!editForm.title.trim() && !editForm.content.trim()) return;
    const tags = editForm.tags.split(',').map(t => t.trim()).filter(Boolean);
    const now = new Date().toISOString();
    if (selectedNote) {
      setNotes(notes.map(n => n.id === selectedNote.id ? {
        ...n, title: editForm.title, content: editForm.content,
        folder: editForm.folder, tags, updatedAt: now,
      } : n));
    } else {
      const newNote = {
        id: generateId(), title: editForm.title || 'Untitled', content: editForm.content,
        folder: editForm.folder, tags, createdAt: now, updatedAt: now,
      };
      setNotes([newNote, ...notes]);
      setSelectedNote(newNote);
    }
  };

  const deleteNote = (id) => {
    setNotes(notes.filter(n => n.id !== id));
    if (selectedNote?.id === id) {
      setSelectedNote(null);
      setShowEditor(false);
    }
  };

  const addFolder = () => {
    if (newFolderName.trim()) {
      // Folders exist implicitly via notes - just close
      setSelectedFolder(newFolderName.trim());
      setFolderModalOpen(false);
      setNewFolderName('');
    }
  };

  return (
    <div className="max-w-5xl" style={{ height: 'calc(100vh - 100px)' }}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Notes</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {notes.length} note{notes.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Button onClick={openNew} size="sm"><Plus size={16} /> New Note</Button>
      </div>

      <div className="flex gap-4" style={{ height: 'calc(100% - 80px)' }}>
        {/* Sidebar - folders + list */}
        <div className="w-72 flex-shrink-0 flex flex-col gap-3 hidden md:flex">
          {/* Search */}
          <SearchBar value={search} onChange={setSearch} placeholder="Search notes..." />

          {/* Folders */}
          <div className="space-y-0.5">
            <button
              onClick={() => setSelectedFolder('all')}
              className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium border-0 cursor-pointer text-left"
              style={{
                background: selectedFolder === 'all' ? 'var(--color-accent-muted)' : 'transparent',
                color: selectedFolder === 'all' ? 'var(--color-accent)' : 'var(--text-secondary)',
              }}
            >
              <FileText size={14} /> All Notes
              <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>{notes.length}</span>
            </button>
            {folders.map(f => (
              <button
                key={f}
                onClick={() => setSelectedFolder(f)}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium border-0 cursor-pointer text-left"
                style={{
                  background: selectedFolder === f ? 'var(--color-accent-muted)' : 'transparent',
                  color: selectedFolder === f ? 'var(--color-accent)' : 'var(--text-secondary)',
                }}
              >
                <FolderOpen size={14} /> {f}
                <span className="ml-auto text-xs" style={{ color: 'var(--text-muted)' }}>
                  {notes.filter(n => n.folder === f).length}
                </span>
              </button>
            ))}
            <button
              onClick={() => setFolderModalOpen(true)}
              className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs border-0 cursor-pointer text-left"
              style={{ background: 'transparent', color: 'var(--text-muted)' }}
            >
              <FolderPlus size={12} /> New Folder
            </button>
          </div>

          {/* Note List */}
          <div className="flex-1 overflow-y-auto space-y-1">
            {filtered.map(note => (
              <div
                key={note.id}
                onClick={() => openEdit(note)}
                className="px-3 py-2.5 rounded-lg cursor-pointer transition-colors"
                style={{
                  background: selectedNote?.id === note.id ? 'var(--color-accent-muted)' : 'transparent',
                }}
                onMouseEnter={(e) => {
                  if (selectedNote?.id !== note.id) e.currentTarget.style.background = 'var(--bg-hover)';
                }}
                onMouseLeave={(e) => {
                  if (selectedNote?.id !== note.id) e.currentTarget.style.background = 'transparent';
                }}
              >
                <div className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {note.title || 'Untitled'}
                </div>
                <div className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  {note.content?.slice(0, 50) || 'Empty'}
                </div>
                <div className="text-[10px] mt-1" style={{ color: 'var(--text-muted)' }}>
                  {formatRelative(note.updatedAt || note.createdAt)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Editor / Preview */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile: Search bar */}
          <div className="md:hidden mb-3">
            <SearchBar value={search} onChange={setSearch} placeholder="Search notes..." />
          </div>

          {showEditor ? (
            <Card className="flex-1 flex flex-col overflow-hidden" style={{ padding: 0 }}>
              {/* Editor Header */}
              <div className="flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: 'var(--border-color)' }}>
                <input
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  placeholder="Note title..."
                  className="flex-1 text-base font-semibold border-0 bg-transparent outline-none"
                  style={{ color: 'var(--text-primary)' }}
                />
                <div className="flex gap-1">
                  <button
                    onClick={() => setPreview(!preview)}
                    className="p-1.5 rounded-md border-0 cursor-pointer"
                    style={{
                      background: preview ? 'var(--color-accent-muted)' : 'transparent',
                      color: preview ? 'var(--color-accent)' : 'var(--text-muted)',
                    }}
                    title={preview ? 'Edit' : 'Preview'}
                  >
                    {preview ? <PenLine size={14} /> : <Eye size={14} />}
                  </button>
                  <button
                    onClick={saveNote}
                    className="px-3 py-1 rounded-md border-0 cursor-pointer text-xs font-medium"
                    style={{ background: 'var(--color-accent)', color: 'white' }}
                  >
                    Save
                  </button>
                  {selectedNote && (
                    <button
                      onClick={() => deleteNote(selectedNote.id)}
                      className="p-1.5 rounded-md border-0 cursor-pointer"
                      style={{ background: 'transparent', color: 'var(--text-muted)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              {/* Folder + Tags */}
              <div className="flex items-center gap-3 px-4 py-2 border-b" style={{ borderColor: 'var(--border-color)' }}>
                <Select
                  value={editForm.folder}
                  onChange={(e) => setEditForm({ ...editForm, folder: e.target.value })}
                  options={folders}
                  className="w-32"
                />
                <input
                  value={editForm.tags}
                  onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
                  placeholder="Tags (comma separated)"
                  className="flex-1 text-xs border-0 bg-transparent outline-none"
                  style={{ color: 'var(--text-secondary)' }}
                />
              </div>

              {/* Content area */}
              <div className="flex-1 overflow-y-auto">
                {preview ? (
                  <div className="p-6 markdown-body">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {editForm.content || '*Nothing to preview*'}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <textarea
                    value={editForm.content}
                    onChange={(e) => setEditForm({ ...editForm, content: e.target.value })}
                    placeholder="Write your note... (Markdown supported)"
                    className="w-full h-full p-6 border-0 bg-transparent resize-none outline-none text-sm leading-relaxed"
                    style={{ color: 'var(--text-primary)', fontFamily: "'Inter', sans-serif", minHeight: '300px' }}
                  />
                )}
              </div>
            </Card>
          ) : (
            /* Mobile note list or desktop empty state */
            <div className="md:hidden space-y-2">
              {filtered.length === 0 ? (
                <EmptyState icon={FileText} title="No notes yet" description="Create your first note to get started." action={<Button size="sm" onClick={openNew}><Plus size={14} /> New Note</Button>} />
              ) : (
                filtered.map(note => (
                  <Card key={note.id} hover onClick={() => openEdit(note)} style={{ padding: '14px 16px' }}>
                    <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{note.title || 'Untitled'}</div>
                    <div className="text-xs mt-1 truncate" style={{ color: 'var(--text-muted)' }}>
                      {note.content?.slice(0, 80) || 'Empty'}
                    </div>
                    <div className="text-[10px] mt-1.5" style={{ color: 'var(--text-muted)' }}>
                      {formatRelative(note.updatedAt || note.createdAt)}
                      {note.folder && ` · ${note.folder}`}
                    </div>
                  </Card>
                ))
              )}
            </div>
          )}
          {!showEditor && (
            <div className="hidden md:flex flex-1 items-center justify-center">
              <EmptyState
                icon={FileText}
                title="Select a note"
                description="Choose a note from the sidebar or create a new one."
                action={<Button size="sm" onClick={openNew}><Plus size={14} /> New Note</Button>}
              />
            </div>
          )}
        </div>
      </div>

      {/* New Folder Modal */}
      <Modal isOpen={folderModalOpen} onClose={() => setFolderModalOpen(false)} title="New Folder" maxWidth="360px">
        <Input
          label="Folder Name"
          value={newFolderName}
          onChange={(e) => setNewFolderName(e.target.value)}
          placeholder="e.g., Work, Ideas"
          id="folder-name"
          onKeyDown={(e) => e.key === 'Enter' && addFolder()}
        />
        <div className="flex justify-end gap-3 mt-4">
          <Button variant="secondary" size="sm" onClick={() => setFolderModalOpen(false)}>Cancel</Button>
          <Button size="sm" onClick={addFolder}>Create</Button>
        </div>
      </Modal>
    </div>
  );
}
