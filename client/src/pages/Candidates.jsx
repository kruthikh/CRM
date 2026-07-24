import React, { useState, useEffect, useCallback, useContext } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const STAGES = ['Applied', 'Screening', 'Interview', 'Offer', 'Hired', 'Rejected'];

const stageColors = {
  Applied: '#6366f1',
  Screening: '#f59e0b',
  Interview: '#3b82f6',
  Offer: '#8b5cf6',
  Hired: '#10b981',
  Rejected: '#ef4444',
};

const Candidates = () => {
  const { user } = useContext(AuthContext); // Used for roles or remove if unused
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    jobPosting: '',
    stage: 'Applied',
    source: 'Direct',
  });
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [candRes, jobRes] = await Promise.all([
        api.get('/candidates', { params: { limit: 200 } }),
        api.get('/job-postings', { params: { limit: 100 } }),
      ]);
      setCandidates(candRes.data.data || []);
      setJobs(jobRes.data.data || []);
    } catch (err) {
      console.error('Failed to load candidates:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openCreate = () => {
    setEditItem(null);
    setFormData({ firstName: '', lastName: '', email: '', phone: '', jobPosting: jobs[0]?._id || '', stage: 'Applied', source: 'Direct' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setFormData({
      firstName: item.firstName || '',
      lastName: item.lastName || '',
      email: item.email || '',
      phone: item.phone || '',
      jobPosting: item.jobPosting?._id || item.jobPosting || '',
      stage: item.stage || 'Applied',
      source: item.source || 'Direct',
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editItem) {
        await api.patch(`/candidates/${editItem._id}`, formData);
      } else {
        await api.post('/candidates', formData);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this candidate?')) return;
    try {
      await api.delete(`/candidates/${id}`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const moveStage = async (id, newStage) => {
    try {
      await api.patch(`/candidates/${id}`, { stage: newStage });
      setCandidates(prev => prev.map(c => c._id === id ? { ...c, stage: newStage } : c));
    } catch (err) {
      console.error('Stage update failed:', err);
    }
  };

  const getJobTitle = (jobPosting) => {
    if (!jobPosting) return '—';
    if (typeof jobPosting === 'object') return jobPosting.title;
    const job = jobs.find(j => j._id === jobPosting);
    return job ? job.title : '—';
  };

  if (loading) return <div className="page-loader">Loading Candidates...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Recruitment Pipeline</h1>
          <p>Track candidates across hiring stages.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={18} /> Add Candidate
        </button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem' }}>
        {STAGES.map(stage => {
          const stageCandidates = candidates.filter(c => c.stage === stage);
          return (
            <div
              key={stage}
              style={{
                minWidth: '240px',
                backgroundColor: 'var(--surface-color)',
                padding: '1rem',
                borderRadius: 'var(--radius-md)',
                borderTop: `3px solid ${stageColors[stage]}`,
              }}
            >
              <h3 style={{ fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem', color: stageColors[stage] }}>
                {stage} <span style={{ color: 'var(--text-secondary)', fontWeight: 400 }}>({stageCandidates.length})</span>
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {stageCandidates.map(candidate => (
                  <div key={candidate._id} className="glass-panel" style={{ padding: '0.875rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <strong style={{ fontSize: '0.9rem' }}>{candidate.firstName} {candidate.lastName}</strong>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <button className="icon-btn" style={{ padding: '0.2rem' }} onClick={() => openEdit(candidate)}>
                          <Edit2 size={13} />
                        </button>
                        <button className="icon-btn danger" style={{ padding: '0.2rem' }} onClick={() => handleDelete(candidate._id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '0.25rem 0' }}>{candidate.email}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '0.25rem 0' }}>{getJobTitle(candidate.jobPosting)}</p>
                    <select
                      style={{ marginTop: '0.5rem', width: '100%', fontSize: '0.75rem', padding: '0.3rem 0.5rem', backgroundColor: 'var(--bg-color)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', borderRadius: '4px' }}
                      value={candidate.stage}
                      onChange={(e) => moveStage(candidate._id, e.target.value)}
                    >
                      {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
                {stageCandidates.length === 0 && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textAlign: 'center', padding: '1rem 0' }}>No candidates</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal glass-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editItem ? 'Edit' : 'Add'} Candidate</h2>
              <button onClick={() => setShowModal(false)} className="icon-btn"><X size={20} /></button>
            </div>
            {error && <div className="alert-error" style={{ margin: '0 1.5rem 1rem' }}>{error}</div>}
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="input-group">
                <label>First Name</label>
                <input className="input-field" value={formData.firstName} onChange={e => setFormData({ ...formData, firstName: e.target.value })} required />
              </div>
              <div className="input-group">
                <label>Last Name</label>
                <input className="input-field" value={formData.lastName} onChange={e => setFormData({ ...formData, lastName: e.target.value })} required />
              </div>
              <div className="input-group">
                <label>Email</label>
                <input type="email" className="input-field" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
              </div>
              <div className="input-group">
                <label>Phone</label>
                <input className="input-field" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Job Posting</label>
                <select className="input-field" value={formData.jobPosting} onChange={e => setFormData({ ...formData, jobPosting: e.target.value })} required>
                  <option value="">Select a job...</option>
                  {jobs.map(j => <option key={j._id} value={j._id}>{j.title} — {j.department}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Stage</label>
                <select className="input-field" value={formData.stage} onChange={e => setFormData({ ...formData, stage: e.target.value })}>
                  {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Source</label>
                <select className="input-field" value={formData.source} onChange={e => setFormData({ ...formData, source: e.target.value })}>
                  {['Direct', 'Referral', 'LinkedIn', 'Job Board', 'Agency', 'Internal'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editItem ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Candidates;
