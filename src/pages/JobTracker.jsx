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
import { JOB_STATUSES, generateId } from '../utils/constants';
import { formatDateShort } from '../utils/dates';
import { Plus, Briefcase, Trash2, Edit2, ExternalLink, Filter, TrendingUp } from 'lucide-react';

export default function JobTracker() {
  const [jobs, setJobs] = useLocalStorage('lifetrack_jobs', []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [form, setForm] = useState({
    company: '', role: '', status: 'applied', link: '', notes: '', dateApplied: new Date().toISOString().slice(0, 10),
  });

  const openAdd = () => {
    setEditingJob(null);
    setForm({ company: '', role: '', status: 'applied', link: '', notes: '', dateApplied: new Date().toISOString().slice(0, 10) });
    setModalOpen(true);
  };

  const openEdit = (job) => {
    setEditingJob(job);
    setForm({
      company: job.company, role: job.role, status: job.status,
      link: job.link || '', notes: job.notes || '', dateApplied: job.dateApplied || '',
    });
    setModalOpen(true);
  };

  const saveJob = () => {
    if (!form.company.trim() || !form.role.trim()) return;
    if (editingJob) {
      setJobs(jobs.map(j => j.id === editingJob.id ? {
        ...j, ...form, updatedAt: new Date().toISOString(),
      } : j));
    } else {
      setJobs([{
        id: generateId(), ...form, updatedAt: new Date().toISOString(),
      }, ...jobs]);
    }
    setModalOpen(false);
  };

  const deleteJob = (id) => setJobs(jobs.filter(j => j.id !== id));

  const filtered = useMemo(() => {
    return jobs.filter(j => {
      if (filterStatus !== 'all' && j.status !== filterStatus) return false;
      if (search) {
        const q = search.toLowerCase();
        return j.company.toLowerCase().includes(q) || j.role.toLowerCase().includes(q);
      }
      return true;
    }).sort((a, b) => new Date(b.dateApplied) - new Date(a.dateApplied));
  }, [jobs, filterStatus, search]);

  // Stats
  const stats = useMemo(() => ({
    total: jobs.length,
    applied: jobs.filter(j => j.status === 'applied').length,
    interview: jobs.filter(j => j.status === 'interview').length,
    offer: jobs.filter(j => j.status === 'offer').length,
    rejected: jobs.filter(j => j.status === 'rejected').length,
    responseRate: jobs.length > 0
      ? Math.round(((jobs.filter(j => j.status !== 'applied').length) / jobs.length) * 100)
      : 0,
  }), [jobs]);

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>Job Applications</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Track your job search progress
          </p>
        </div>
        <Button onClick={openAdd} size="sm"><Plus size={16} /> Add Application</Button>
      </div>

      {/* Stats */}
      {jobs.length > 0 && (
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'var(--text-primary)' },
            { label: 'Applied', value: stats.applied, color: JOB_STATUSES.applied.color },
            { label: 'Interview', value: stats.interview, color: JOB_STATUSES.interview.color },
            { label: 'Offer', value: stats.offer, color: JOB_STATUSES.offer.color },
            { label: 'Rejected', value: stats.rejected, color: JOB_STATUSES.rejected.color },
            { label: 'Response', value: `${stats.responseRate}%`, color: 'var(--color-accent)' },
          ].map(s => (
            <Card key={s.label} style={{ padding: '12px', textAlign: 'center' }}>
              <div className="text-lg font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>{s.label}</div>
            </Card>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search company or role..." className="flex-1 min-w-[200px]" />
        <Select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          options={[{ value: 'all', label: 'All Statuses' }, ...Object.entries(JOB_STATUSES).map(([k, v]) => ({ value: k, label: v.label }))]}
          className="w-36"
        />
      </div>

      {/* Job list */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={search || filterStatus !== 'all' ? 'No matching applications' : 'No applications yet'}
          description="Start tracking your job applications to stay organized."
          action={!search && filterStatus === 'all' ? <Button size="sm" onClick={openAdd}><Plus size={14} /> Add Application</Button> : undefined}
        />
      ) : (
        <div className="space-y-2">
          {filtered.map(job => {
            const status = JOB_STATUSES[job.status] || JOB_STATUSES.applied;
            return (
              <Card key={job.id} className="group" style={{ padding: '16px' }}>
                <div className="flex items-start gap-4">
                  {/* Company icon placeholder */}
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold"
                    style={{ background: `${status.bg}`, color: status.color }}>
                    {job.company.charAt(0).toUpperCase()}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {job.company}
                      </h3>
                      <Badge color={status.color} bg={status.bg} size="xs">{status.label}</Badge>
                    </div>
                    <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{job.role}</p>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Applied {formatDateShort(job.dateApplied)}
                      </span>
                      {job.link && (
                        <a href={job.link} target="_blank" rel="noopener noreferrer"
                          className="text-[11px] flex items-center gap-0.5 no-underline"
                          style={{ color: 'var(--color-accent)' }}>
                          <ExternalLink size={10} /> Link
                        </a>
                      )}
                      {job.notes && (
                        <span className="text-[11px] truncate max-w-[200px]" style={{ color: 'var(--text-muted)' }}>
                          {job.notes}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(job)}
                      className="p-1.5 rounded border-0 cursor-pointer"
                      style={{ background: 'transparent', color: 'var(--text-muted)' }}>
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => deleteJob(job.id)}
                      className="p-1.5 rounded border-0 cursor-pointer"
                      style={{ background: 'transparent', color: 'var(--text-muted)' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingJob ? 'Edit Application' : 'Add Application'} maxWidth="500px">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })}
              placeholder="Google" required id="job-company" />
            <Input label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
              placeholder="Frontend Engineer" required id="job-role" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={Object.entries(JOB_STATUSES).map(([k, v]) => ({ value: k, label: v.label }))}
              id="job-status" />
            <Input label="Date Applied" type="date" value={form.dateApplied}
              onChange={(e) => setForm({ ...form, dateApplied: e.target.value })} id="job-date" />
          </div>
          <Input label="Application Link" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })}
            placeholder="https://..." id="job-link" />
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Interview notes, referral contact, etc." rows={3} id="job-notes" />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={saveJob}>{editingJob ? 'Save Changes' : 'Add Application'}</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
