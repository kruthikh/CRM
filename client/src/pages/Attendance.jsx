import React, { useState, useEffect, useCallback, useContext } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2, X, LogIn, LogOut } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const statusBadge = (val) => {
  const colors = { present: '#10b981', absent: '#ef4444', half_day: '#f59e0b', on_leave: '#6366f1', holiday: '#3b82f6', weekend: '#6b7280' };
  return (
    <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>
      {val?.replace('_', ' ') || '—'}
    </span>
  );
};

const HR_ROLES = ['super_admin', 'hr_manager', 'hr_executive'];

const Attendance = () => {
  const { user } = useContext(AuthContext);
  const isHR = HR_ROLES.includes(user?.role);

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [todayRecord, setTodayRecord] = useState(null);
  const [checkInLoading, setCheckInLoading] = useState(false);
  const [formData, setFormData] = useState({ employee: '', date: '', status: 'present', checkIn: '', checkOut: '', notes: '' });
  const [error, setError] = useState('');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = isHR ? '/attendance' : '/attendance/my-attendance';
      const { data } = await api.get(endpoint, { params: { month, year } });
      setRecords(data.data || []);

      if (!isHR) {
        const today = new Date().toISOString().split('T')[0];
        const rec = (data.data || []).find(r => new Date(r.date).toISOString().split('T')[0] === today);
        setTodayRecord(rec || null);
      }
    } catch (err) {
      console.error('Failed to load attendance:', err);
    } finally {
      setLoading(false);
    }
  }, [isHR, month, year]);

  useEffect(() => {
    fetchAttendance();
    if (isHR) {
      api.get('/employees', { params: { limit: 200 } }).then(res => setEmployees(res.data.data || [])).catch(console.error);
    }
  }, [fetchAttendance, isHR]);

  const handleCheckIn = async () => {
    setCheckInLoading(true);
    try {
      await api.post('/attendance/check-in');
      fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-in failed.');
    } finally {
      setCheckInLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setCheckInLoading(true);
    try {
      await api.post('/attendance/check-out');
      fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed.');
    } finally {
      setCheckInLoading(false);
    }
  };

  const openCreate = () => {
    setEditItem(null);
    setFormData({ employee: employees[0]?._id || '', date: new Date().toISOString().split('T')[0], status: 'present', checkIn: '', checkOut: '', notes: '' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setFormData({
      employee: item.employee?._id || item.employee || '',
      date: item.date ? new Date(item.date).toISOString().split('T')[0] : '',
      status: item.status || 'present',
      checkIn: item.checkIn ? new Date(item.checkIn).toISOString().slice(0, 16) : '',
      checkOut: item.checkOut ? new Date(item.checkOut).toISOString().slice(0, 16) : '',
      notes: item.notes || '',
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editItem) {
        await api.patch(`/attendance/${editItem._id}`, formData);
      } else {
        await api.post('/attendance', formData);
      }
      setShowModal(false);
      fetchAttendance();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this attendance record?')) return;
    try {
      await api.delete(`/attendance/${id}`);
      fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Attendance</h1>
          <p>{isHR ? 'Track and manage employee attendance records' : 'Your monthly attendance history'}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select className="input-field" style={{ margin: 0, width: 'auto' }} value={month} onChange={e => setMonth(Number(e.target.value))}>
            {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
          </select>
          <select className="input-field" style={{ margin: 0, width: 'auto' }} value={year} onChange={e => setYear(Number(e.target.value))}>
            {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          {isHR && (
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={18} /> Add Record
            </button>
          )}
        </div>
      </div>

      {!isHR && (
        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Today's Status</p>
            <div>{todayRecord ? statusBadge(todayRecord.status) : <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Not recorded</span>}</div>
          </div>
          {todayRecord?.checkIn && (
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Check In</p>
              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{new Date(todayRecord.checkIn).toLocaleTimeString()}</p>
            </div>
          )}
          {todayRecord?.checkOut && (
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Check Out</p>
              <p style={{ fontWeight: 600, fontSize: '0.9rem' }}>{new Date(todayRecord.checkOut).toLocaleTimeString()}</p>
            </div>
          )}
          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.75rem' }}>
            {!todayRecord?.checkIn && (
              <button className="btn btn-primary" onClick={handleCheckIn} disabled={checkInLoading}>
                <LogIn size={16} /> {checkInLoading ? 'Processing...' : 'Check In'}
              </button>
            )}
            {todayRecord?.checkIn && !todayRecord?.checkOut && (
              <button className="btn btn-secondary" onClick={handleCheckOut} disabled={checkInLoading}>
                <LogOut size={16} /> {checkInLoading ? 'Processing...' : 'Check Out'}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        {loading ? (
          <div className="page-loader">Loading attendance...</div>
        ) : records.length === 0 ? (
          <div className="empty-state"><p>No attendance records found for {MONTHS[month - 1]} {year}.</p></div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {isHR && <th>Employee</th>}
                  <th>Date</th>
                  <th>Status</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Hours</th>
                  {isHR && <th style={{ textAlign: 'right' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {records.map(rec => (
                  <tr key={rec._id}>
                    {isHR && (
                      <td>
                        {rec.employee ? `${rec.employee.firstName || ''} ${rec.employee.lastName || ''}`.trim() : '—'}
                      </td>
                    )}
                    <td>{new Date(rec.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td>{statusBadge(rec.status)}</td>
                    <td>{rec.checkIn ? new Date(rec.checkIn).toLocaleTimeString() : '—'}</td>
                    <td>{rec.checkOut ? new Date(rec.checkOut).toLocaleTimeString() : '—'}</td>
                    <td>{rec.workedHours ? `${rec.workedHours}h` : '—'}</td>
                    {isHR && (
                      <td style={{ textAlign: 'right' }}>
                        <button className="icon-btn" title="Edit" onClick={() => openEdit(rec)}>
                          <Edit2 size={15} />
                        </button>
                        <button className="icon-btn danger" title="Delete" onClick={() => handleDelete(rec._id)}>
                          <Trash2 size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && isHR && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal glass-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editItem ? 'Edit' : 'Add'} Attendance Record</h2>
              <button onClick={() => setShowModal(false)} className="icon-btn"><X size={20} /></button>
            </div>
            {error && <div className="alert-error" style={{ margin: '0 1.5rem 1rem' }}>{error}</div>}
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="input-group">
                <label>Employee</label>
                <select className="input-field" value={formData.employee} onChange={e => setFormData({ ...formData, employee: e.target.value })} required>
                  <option value="">Select employee...</option>
                  {employees.map(emp => (
                    <option key={emp._id} value={emp._id}>{emp.firstName} {emp.lastName} ({emp.employeeCode})</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Date</label>
                <input type="date" className="input-field" value={formData.date} onChange={e => setFormData({ ...formData, date: e.target.value })} required />
              </div>
              <div className="input-group">
                <label>Status</label>
                <select className="input-field" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                  {['present', 'absent', 'half_day', 'on_leave', 'holiday', 'weekend'].map(s => (
                    <option key={s} value={s}>{s.replace('_', ' ')}</option>
                  ))}
                </select>
              </div>
              <div className="input-group">
                <label>Check In Time</label>
                <input type="datetime-local" className="input-field" value={formData.checkIn} onChange={e => setFormData({ ...formData, checkIn: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Check Out Time</label>
                <input type="datetime-local" className="input-field" value={formData.checkOut} onChange={e => setFormData({ ...formData, checkOut: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Notes</label>
                <textarea className="input-field" rows={2} value={formData.notes} onChange={e => setFormData({ ...formData, notes: e.target.value })} />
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

export default Attendance;
