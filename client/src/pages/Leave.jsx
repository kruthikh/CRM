import React, { useState, useEffect, useCallback, useContext } from 'react';
import api from '../api/axios';
import { Plus, Check, X, Trash2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const statusBadge = (val) => {
  const colors = { pending: '#f59e0b', approved: '#10b981', rejected: '#ef4444', cancelled: '#6b7280' };
  return (
    <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>
      {val?.toUpperCase() || '—'}
    </span>
  );
};

const HR_ROLES = ['super_admin', 'hr_manager'];
const HR_VIEW_ROLES = ['super_admin', 'hr_manager', 'hr_executive'];

const Leave = () => {
  const { user } = useContext(AuthContext);
  const isHR = HR_VIEW_ROLES.includes(user?.role);
  const canApprove = HR_ROLES.includes(user?.role);

  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [formData, setFormData] = useState({
    leaveType: 'casual',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [adminFormData, setAdminFormData] = useState({
    employee: '',
    leaveType: 'casual',
    startDate: '',
    endDate: '',
    reason: '',
    status: 'approved',
  });
  const [error, setError] = useState('');
  const [isAdminCreate, setIsAdminCreate] = useState(false);

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/leaves', { params: { sort: '-createdAt', limit: 50 } });
      setLeaves(data.data || []);
    } catch (err) {
      console.error('Failed to load leaves:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaves();
    if (isHR) {
      api.get('/employees', { params: { limit: 200 } })
        .then(res => setEmployees(res.data.data || []))
        .catch(console.error);
    }
  }, [fetchLeaves, isHR]);

  const openApply = () => {
    setIsAdminCreate(false);
    setFormData({ leaveType: 'casual', startDate: '', endDate: '', reason: '' });
    setError('');
    setShowModal(true);
  };

  const openAdminCreate = () => {
    setIsAdminCreate(true);
    setAdminFormData({ employee: employees[0]?._id || '', leaveType: 'casual', startDate: '', endDate: '', reason: '', status: 'approved' });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isAdminCreate) {
        await api.post('/leaves/admin-create', adminFormData);
      } else {
        await api.post('/leaves', formData);
      }
      setShowModal(false);
      fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const approveLeave = async (id) => {
    try {
      await api.post(`/leaves/${id}/approve`);
      fetchLeaves();
    } catch (err) {
      alert(err.response?.data?.message || 'Approval failed.');
    }
  };

  const openReject = (leave) => {
    setSelectedLeave(leave);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const confirmReject = async () => {
    try {
      await api.post(`/leaves/${selectedLeave._id}/reject`, { reason: rejectReason });
      setShowRejectModal(false);
      fetchLeaves();
    } catch (err) {
      alert(err.response?.data?.message || 'Rejection failed.');
    }
  };

  const cancelLeave = async (id) => {
    if (!window.confirm('Cancel this leave request?')) return;
    try {
      await api.post(`/leaves/${id}/cancel`);
      fetchLeaves();
    } catch (err) {
      alert(err.response?.data?.message || 'Cancel failed.');
    }
  };

  const LEAVE_TYPES = ['casual', 'sick', 'earned', 'unpaid', 'maternity', 'paternity', 'bereavement', 'other'];

  const getEmployeeName = (emp) => {
    if (!emp) return '—';
    if (typeof emp === 'object') return `${emp.firstName} ${emp.lastName}`;
    return '—';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Leave Management</h1>
          <p>{isHR ? 'Review and manage all leave requests' : 'Apply for leave and track your requests'}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          {!isHR && (
            <button className="btn btn-primary" onClick={openApply}>
              <Plus size={18} /> Apply for Leave
            </button>
          )}
          {canApprove && (
            <button className="btn btn-secondary" onClick={openAdminCreate}>
              <Plus size={18} /> Create Leave (Admin)
            </button>
          )}
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        {loading ? (
          <div className="page-loader">Loading leave records...</div>
        ) : leaves.length === 0 ? (
          <div className="empty-state">
            <p>{isHR ? 'No leave requests found.' : 'You have no leave requests. Click "Apply for Leave" to submit one.'}</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {isHR && <th>Employee</th>}
                  <th>Type</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map(leave => (
                  <tr key={leave._id}>
                    {isHR && <td>{getEmployeeName(leave.employee)}</td>}
                    <td style={{ textTransform: 'capitalize' }}>{leave.leaveType}</td>
                    <td>{new Date(leave.startDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td>{new Date(leave.endDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td>{leave.totalDays ?? '—'}</td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{leave.reason}</td>
                    <td>{statusBadge(leave.status)}</td>
                    <td style={{ textAlign: 'right' }}>
                      {canApprove && leave.status === 'pending' && (
                        <>
                          <button className="icon-btn" title="Approve" style={{ color: '#10b981' }} onClick={() => approveLeave(leave._id)}>
                            <Check size={15} />
                          </button>
                          <button className="icon-btn danger" title="Reject" onClick={() => openReject(leave)}>
                            <X size={15} />
                          </button>
                        </>
                      )}
                      {!isHR && ['pending', 'approved'].includes(leave.status) && (
                        <button className="icon-btn danger" title="Cancel" onClick={() => cancelLeave(leave._id)}>
                          <Trash2 size={15} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Apply / Create Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal glass-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{isAdminCreate ? 'Create Leave (Admin)' : 'Apply for Leave'}</h2>
              <button onClick={() => setShowModal(false)} className="icon-btn"><X size={20} /></button>
            </div>
            {error && <div className="alert-error" style={{ margin: '0 1.5rem 1rem' }}>{error}</div>}
            <form onSubmit={handleSubmit} className="modal-form">
              {isAdminCreate && (
                <div className="input-group">
                  <label>Employee</label>
                  <select className="input-field" value={adminFormData.employee} onChange={e => setAdminFormData({ ...adminFormData, employee: e.target.value })} required>
                    <option value="">Select employee...</option>
                    {employees.map(emp => (
                      <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName} ({emp.employeeCode})</option>
                    ))}
                  </select>
                </div>
              )}
              <div className="input-group">
                <label>Leave Type</label>
                <select className="input-field"
                  value={isAdminCreate ? adminFormData.leaveType : formData.leaveType}
                  onChange={e => isAdminCreate ? setAdminFormData({ ...adminFormData, leaveType: e.target.value }) : setFormData({ ...formData, leaveType: e.target.value })}
                >
                  {LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Start Date</label>
                <input type="date" className="input-field" required
                  value={isAdminCreate ? adminFormData.startDate : formData.startDate}
                  onChange={e => isAdminCreate ? setAdminFormData({ ...adminFormData, startDate: e.target.value }) : setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div className="input-group">
                <label>End Date</label>
                <input type="date" className="input-field" required
                  value={isAdminCreate ? adminFormData.endDate : formData.endDate}
                  onChange={e => isAdminCreate ? setAdminFormData({ ...adminFormData, endDate: e.target.value }) : setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
              <div className="input-group">
                <label>Reason</label>
                <textarea className="input-field" rows={3} required
                  value={isAdminCreate ? adminFormData.reason : formData.reason}
                  onChange={e => isAdminCreate ? setAdminFormData({ ...adminFormData, reason: e.target.value }) : setFormData({ ...formData, reason: e.target.value })}
                />
              </div>
              {isAdminCreate && (
                <div className="input-group">
                  <label>Status</label>
                  <select className="input-field" value={adminFormData.status} onChange={e => setAdminFormData({ ...adminFormData, status: e.target.value })}>
                    {['pending', 'approved', 'rejected'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{isAdminCreate ? 'Create' : 'Submit Request'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
          <div className="modal glass-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Reject Leave Request</h2>
              <button onClick={() => setShowRejectModal(false)} className="icon-btn"><X size={20} /></button>
            </div>
            <div className="modal-form">
              <div className="input-group">
                <label>Rejection Reason (optional)</label>
                <textarea
                  className="input-field"
                  rows={3}
                  placeholder="Provide a reason for the employee..."
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                />
              </div>
              <div className="modal-actions">
                <button className="btn btn-secondary" onClick={() => setShowRejectModal(false)}>Cancel</button>
                <button className="btn" style={{ backgroundColor: '#ef4444', color: '#fff' }} onClick={confirmReject}>Reject Leave</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leave;
