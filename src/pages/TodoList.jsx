import { useState, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input, { Textarea } from '../components/ui/Input';
import Select from '../components/ui/Select';
import SearchBar from '../components/ui/SearchBar';
import EmptyState from '../components/ui/EmptyState';
import { PRIORITIES, DEFAULT_CATEGORIES, generateId } from '../utils/constants';
import { formatDateShort, isOverdue, isToday } from '../utils/dates';
import { Plus, Check, Trash2, Edit2, ListChecks, History, Filter } from 'lucide-react';

export default function TodoList() {
  const [todos, setTodos] = useLocalStorage('lifetrack_todos', []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [tab, setTab] = useState('active'); // active | done
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium', category: 'Personal', dueDate: '', tags: '' });

  const openAdd = () => {
    setEditingTodo(null);
    setForm({ title: '', description: '', priority: 'medium', category: 'Personal', dueDate: '', tags: '' });
    setModalOpen(true);
  };

  const openEdit = (todo) => {
    setEditingTodo(todo);
    setForm({
      title: todo.title,
      description: todo.description || '',
      priority: todo.priority,
      category: todo.category || 'Personal',
      dueDate: todo.dueDate || '',
      tags: (todo.tags || []).join(', '),
    });
    setModalOpen(true);
  };

  const saveTodo = () => {
    if (!form.title.trim()) return;
    const tags = form.tags.split(',').map(t => t.trim()).filter(Boolean);
    if (editingTodo) {
      setTodos(todos.map(t => t.id === editingTodo.id ? {
        ...t, title: form.title, description: form.description,
        priority: form.priority, category: form.category,
        dueDate: form.dueDate, tags,
      } : t));
    } else {
      setTodos([{
        id: generateId(), title: form.title, description: form.description,
        priority: form.priority, category: form.category,
        dueDate: form.dueDate, tags, completed: false,
        completedAt: null, createdAt: new Date().toISOString(),
      }, ...todos]);
    }
    setModalOpen(false);
  };

  const toggleComplete = (id) => {
    setTodos(todos.map(t => t.id === id ? {
      ...t,
      completed: !t.completed,
      completedAt: !t.completed ? new Date().toISOString() : null,
    } : t));
  };

  const deleteTodo = (id) => setTodos(todos.filter(t => t.id !== id));

  const filtered = useMemo(() => {
    return todos.filter(t => {
      if (tab === 'active' && t.completed) return false;
      if (tab === 'done' && !t.completed) return false;
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
      if (filterCategory !== 'all' && t.category !== filterCategory) return false;
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [todos, tab, filterPriority, filterCategory, search]);

  const categories = useMemo(() => {
    const cats = new Set(todos.map(t => t.category).filter(Boolean));
    DEFAULT_CATEGORIES.forEach(c => cats.add(c));
    return [...cats];
  }, [todos]);

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>To-Do List</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {todos.filter(t => !t.completed).length} active · {todos.filter(t => t.completed).length} completed
          </p>
        </div>
        <Button onClick={openAdd} size="sm"><Plus size={16} /> Add Task</Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-lg mb-4" style={{ background: 'var(--bg-tertiary)' }}>
        {[
          { id: 'active', label: 'Active', icon: ListChecks },
          { id: 'done', label: 'Completed', icon: History },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="flex items-center gap-1.5 flex-1 px-3 py-2 rounded-md text-sm font-medium border-0 cursor-pointer transition-all"
            style={{
              background: tab === t.id ? 'var(--bg-secondary)' : 'transparent',
              color: tab === t.id ? 'var(--text-primary)' : 'var(--text-muted)',
              boxShadow: tab === t.id ? 'var(--shadow-card)' : 'none',
            }}
          >
            <t.icon size={14} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search tasks..." className="flex-1 min-w-[200px]" />
        <Select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          options={[{ value: 'all', label: 'All Priorities' }, ...Object.entries(PRIORITIES).map(([k, v]) => ({ value: k, label: v.label }))]}
          className="w-36"
        />
        <Select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          options={[{ value: 'all', label: 'All Categories' }, ...categories.map(c => ({ value: c, label: c }))]}
          className="w-36"
        />
      </div>

      {/* Task List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={tab === 'done' ? History : ListChecks}
          title={tab === 'done' ? 'No completed tasks' : 'No tasks found'}
          description={tab === 'done' ? 'Complete some tasks to see them here.' : search ? 'Try a different search term.' : 'Add your first task to get started!'}
          action={tab === 'active' && !search ? <Button size="sm" onClick={openAdd}><Plus size={14} /> Add Task</Button> : undefined}
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((todo) => {
            const overdue = !todo.completed && isOverdue(todo.dueDate);
            const dueToday = !todo.completed && isToday(todo.dueDate);
            return (
              <Card
                key={todo.id}
                className={`flex items-start gap-3 group ${todo.completed ? 'opacity-60' : ''}`}
                style={{ padding: '14px 16px' }}
              >
                {/* Checkbox */}
                <button
                  onClick={() => toggleComplete(todo.id)}
                  className={`w-5 h-5 rounded-md border-2 flex-shrink-0 mt-0.5 flex items-center justify-center cursor-pointer transition-all ${todo.completed ? 'checkbox-pop' : ''}`}
                  style={{
                    borderColor: todo.completed ? 'var(--color-accent)' : 'var(--border-hover)',
                    background: todo.completed ? 'var(--color-accent)' : 'transparent',
                  }}
                >
                  {todo.completed && <Check size={12} color="white" strokeWidth={3} />}
                </button>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-sm font-medium ${todo.completed ? 'line-through' : ''}`}
                      style={{ color: todo.completed ? 'var(--text-muted)' : 'var(--text-primary)' }}
                    >
                      {todo.title}
                    </span>
                    <Badge color={PRIORITIES[todo.priority]?.color} bg={PRIORITIES[todo.priority]?.bg} size="xs">
                      {todo.priority}
                    </Badge>
                    {overdue && <Badge color="#EF4444" bg="rgba(239,68,68,0.1)" size="xs">Overdue</Badge>}
                    {dueToday && <Badge color="var(--color-accent)" bg="var(--color-accent-muted)" size="xs">Today</Badge>}
                  </div>
                  {todo.description && (
                    <p className="text-xs mt-1 line-clamp-1" style={{ color: 'var(--text-muted)' }}>
                      {todo.description}
                    </p>
                  )}
                  <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                    {todo.category && (
                      <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                        {todo.category}
                      </span>
                    )}
                    {todo.dueDate && (
                      <span className="text-[11px]" style={{ color: overdue ? '#EF4444' : 'var(--text-muted)' }}>
                        Due {formatDateShort(todo.dueDate)}
                      </span>
                    )}
                    {todo.completed && todo.completedAt && (
                      <span className="text-[11px]" style={{ color: 'var(--color-success)' }}>
                        ✓ {formatDateShort(todo.completedAt)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => openEdit(todo)}
                    className="p-1.5 rounded-md border-0 cursor-pointer"
                    style={{ background: 'transparent', color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-hover)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => deleteTodo(todo.id)}
                    className="p-1.5 rounded-md border-0 cursor-pointer"
                    style={{ background: 'transparent', color: 'var(--text-muted)' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'var(--color-danger-muted)';
                      e.currentTarget.style.color = 'var(--color-danger)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-muted)';
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTodo ? 'Edit Task' : 'Add New Task'}
        maxWidth="500px"
      >
        <div className="space-y-4">
          <Input
            label="Task Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="What needs to be done?"
            required
            id="todo-title"
          />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Add details (optional)"
            rows={3}
            id="todo-desc"
          />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              options={Object.entries(PRIORITIES).map(([k, v]) => ({ value: k, label: v.label }))}
              id="todo-priority"
            />
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={categories.map(c => ({ value: c, label: c }))}
              id="todo-category"
            />
          </div>
          <Input
            label="Due Date"
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            id="todo-date"
          />
          <Input
            label="Tags (comma separated)"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="e.g., urgent, review"
            id="todo-tags"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={saveTodo}>{editingTodo ? 'Save Changes' : 'Add Task'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
