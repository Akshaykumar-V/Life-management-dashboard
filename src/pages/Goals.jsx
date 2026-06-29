import { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input, { Textarea } from '../components/ui/Input';
import ProgressBar from '../components/ui/ProgressBar';
import EmptyState from '../components/ui/EmptyState';
import { generateId } from '../utils/constants';
import { formatDateShort } from '../utils/dates';
import { Plus, Target, Trash2, Check, ChevronDown, ChevronUp, Trophy } from 'lucide-react';

export default function Goals() {
  const [goals, setGoals] = useLocalStorage('lifetrack_goals', []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', deadline: '', phases: '' });
  const [expandedGoal, setExpandedGoal] = useState(null);

  const openAdd = () => {
    setEditingGoal(null);
    setForm({ title: '', description: '', deadline: '', phases: '' });
    setModalOpen(true);
  };

  const openEdit = (goal) => {
    setEditingGoal(goal);
    setForm({
      title: goal.title,
      description: goal.description || '',
      deadline: goal.deadline || '',
      phases: (goal.phases || []).map(p => p.name).join('\n'),
    });
    setModalOpen(true);
  };

  const saveGoal = () => {
    if (!form.title.trim()) return;
    const phaseNames = form.phases.split('\n').map(p => p.trim()).filter(Boolean);

    if (editingGoal) {
      setGoals(goals.map(g => {
        if (g.id !== editingGoal.id) return g;
        // Preserve completion status for existing phases
        const existingPhases = g.phases || [];
        const newPhases = phaseNames.map(name => {
          const existing = existingPhases.find(p => p.name === name);
          return existing || { id: generateId(), name, completed: false };
        });
        return { ...g, title: form.title, description: form.description, deadline: form.deadline, phases: newPhases };
      }));
    } else {
      setGoals([...goals, {
        id: generateId(),
        title: form.title,
        description: form.description,
        deadline: form.deadline,
        phases: phaseNames.map(name => ({ id: generateId(), name, completed: false })),
        createdAt: new Date().toISOString(),
      }]);
    }
    setModalOpen(false);
  };

  const togglePhase = (goalId, phaseId) => {
    setGoals(goals.map(g => g.id === goalId ? {
      ...g,
      phases: g.phases.map(p => p.id === phaseId ? { ...p, completed: !p.completed } : p),
    } : g));
  };

  const deleteGoal = (id) => {
    setGoals(goals.filter(g => g.id !== id));
    if (expandedGoal === id) setExpandedGoal(null);
  };

  const completedGoals = goals.filter(g => {
    const total = g.phases?.length || 0;
    const done = g.phases?.filter(p => p.completed)?.length || 0;
    return total > 0 && done === total;
  });

  const activeGoals = goals.filter(g => {
    const total = g.phases?.length || 0;
    const done = g.phases?.filter(p => p.completed)?.length || 0;
    return total === 0 || done < total;
  });

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Goals & Milestones</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {activeGoals.length} active · {completedGoals.length} completed
          </p>
        </div>
        <Button onClick={openAdd} size="sm"><Plus size={16} /> Add Goal</Button>
      </div>

      {goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No goals yet"
          description="Set your first goal and break it into achievable milestones."
          action={<Button size="sm" onClick={openAdd}><Plus size={14} /> Add Goal</Button>}
        />
      ) : (
        <div className="space-y-4">
          {/* Active Goals */}
          {activeGoals.length > 0 && (
            <>
              <h2 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Active Goals
              </h2>
              {activeGoals.map(goal => {
                const total = goal.phases?.length || 0;
                const done = goal.phases?.filter(p => p.completed)?.length || 0;
                const percent = total > 0 ? Math.round((done / total) * 100) : 0;
                const isExpanded = expandedGoal === goal.id;

                return (
                  <Card key={goal.id}>
                    <div
                      className="flex items-start gap-3 cursor-pointer"
                      onClick={() => setExpandedGoal(isExpanded ? null : goal.id)}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                        style={{ background: 'var(--color-accent-muted)' }}
                      >
                        <Target size={18} style={{ color: 'var(--color-accent)' }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            {goal.title}
                          </h3>
                          <span className="text-xs font-medium" style={{ color: 'var(--color-accent)' }}>
                            {percent}%
                          </span>
                        </div>
                        {goal.description && (
                          <p className="text-xs mb-2" style={{ color: 'var(--text-muted)' }}>{goal.description}</p>
                        )}
                        <ProgressBar value={done} max={total || 1} height={5} />
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            {done}/{total} milestones
                          </span>
                          {goal.deadline && (
                            <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                              Due {formatDateShort(goal.deadline)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); openEdit(goal); }}
                          className="p-1.5 rounded border-0 cursor-pointer"
                          style={{ background: 'transparent', color: 'var(--text-muted)' }}
                        >
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </div>
                    </div>

                    {isExpanded && goal.phases?.length > 0 && (
                      <div className="mt-4 pt-4 border-t space-y-1" style={{ borderColor: 'var(--border-color)' }}>
                        {goal.phases.map((phase, i) => (
                          <div
                            key={phase.id}
                            className="flex items-center gap-3 px-3 py-2 rounded-lg"
                            style={{ background: phase.completed ? 'var(--color-accent-muted)' : 'var(--bg-tertiary)' }}
                          >
                            <button
                              onClick={() => togglePhase(goal.id, phase.id)}
                              className="w-5 h-5 rounded-md border-2 flex items-center justify-center cursor-pointer flex-shrink-0"
                              style={{
                                borderColor: phase.completed ? 'var(--color-accent)' : 'var(--border-hover)',
                                background: phase.completed ? 'var(--color-accent)' : 'transparent',
                              }}
                            >
                              {phase.completed && <Check size={12} color="white" strokeWidth={3} />}
                            </button>
                            <span
                              className={`text-sm flex-1 ${phase.completed ? 'line-through' : ''}`}
                              style={{ color: phase.completed ? 'var(--text-muted)' : 'var(--text-primary)' }}
                            >
                              {phase.name}
                            </span>
                            <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
                              Phase {i + 1}
                            </span>
                          </div>
                        ))}
                        <div className="flex justify-end pt-2">
                          <button
                            onClick={() => deleteGoal(goal.id)}
                            className="flex items-center gap-1 px-2 py-1 rounded text-xs border-0 cursor-pointer"
                            style={{ background: 'transparent', color: 'var(--color-danger)' }}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}
            </>
          )}

          {/* Completed Goals */}
          {completedGoals.length > 0 && (
            <>
              <h2 className="text-xs font-semibold uppercase tracking-wider mt-8" style={{ color: 'var(--text-muted)' }}>
                <Trophy size={12} className="inline mr-1" /> Completed Goals
              </h2>
              {completedGoals.map(goal => (
                <Card key={goal.id} className="opacity-75">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: 'var(--color-success-muted)' }}>
                      <Trophy size={18} style={{ color: 'var(--color-success)' }} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{goal.title}</h3>
                      <span className="text-[11px]" style={{ color: 'var(--color-success)' }}>
                        ✓ All {goal.phases?.length} milestones completed
                      </span>
                    </div>
                    <button
                      onClick={() => deleteGoal(goal.id)}
                      className="p-1.5 rounded border-0 cursor-pointer"
                      style={{ background: 'transparent', color: 'var(--text-muted)' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </Card>
              ))}
            </>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingGoal ? 'Edit Goal' : 'New Goal'} maxWidth="500px">
        <div className="space-y-4">
          <Input
            label="Goal Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g., Learn Spanish, Build Portfolio"
            required
            id="goal-title"
          />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="What does achieving this goal look like?"
            rows={2}
            id="goal-desc"
          />
          <Input
            label="Target Date"
            type="date"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            id="goal-deadline"
          />
          <Textarea
            label="Milestones (one per line)"
            value={form.phases}
            onChange={(e) => setForm({ ...form, phases: e.target.value })}
            placeholder={"Phase 1: Research\nPhase 2: Practice basics\nPhase 3: Build project"}
            rows={4}
            id="goal-phases"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={saveGoal}>{editingGoal ? 'Save Changes' : 'Create Goal'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
