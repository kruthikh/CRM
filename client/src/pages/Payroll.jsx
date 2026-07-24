import React, { useState, useEffect, useCallback, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { CheckCircle } from 'lucide-react';

const statusBadge = (val) => {
  const colors = { draft: '#6b7280', processed: '#3b82f6', approved: '#f59e0b', paid: '#10b981' };
  return (
    <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>
      {val?.toUpperCase() || '—'}
    </span>
  );
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const HR_ROLES = ['super_admin', 'hr_manager', 'hr_executive'];

const Payroll = () => {
  const { user } = useContext(AuthContext);
  const isHR = HR_ROLES.includes(user?.role);

  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [runLoading, setRunLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchPayroll = useCallback(async () => {
    setLoading(true);
    try {
      const endpoint = isHR ? '/payroll' : '/payroll/my-payslips';
      const { data } = await api.get(endpoint, { params: isHR ? { month, year, limit: 50 } : {} });
      setPayrolls(data.data || []);
    } catch (err) {
      console.error('Failed to load payroll:', err);
    } finally {
      setLoading(false);
    }
  }, [isHR, month, year]);

  useEffect(() => { fetchPayroll(); }, [fetchPayroll]);

  const runPayroll = async () => {
    if (!window.confirm(`Run payroll for ${MONTHS[month - 1]} ${year}? This will process all active employees.`)) return;
    setRunLoading(true);
    setMessage('');
    try {
      const { data } = await api.post('/payroll/run', { month, year });
      setMessage(`Payroll run complete: ${data.data.created} created, ${data.data.updated} updated.`);
      fetchPayroll();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Payroll run failed.');
    } finally {
      setRunLoading(false);
    }
  };

  const approvePayroll = async (id) => {
    try {
      await api.post(`/payroll/${id}/approve`);
      fetchPayroll();
    } catch (err) {
      alert(err.response?.data?.message || 'Approval failed.');
    }
  };

  const getEmployeeName = (emp) => {
    if (!emp) return '—';
    if (typeof emp === 'object') return `${emp.firstName} ${emp.lastName}`;
    return '—';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Payroll</h1>
          <p>{isHR ? 'Process and manage monthly payroll' : 'Your payslip history'}</p>
        </div>
        {isHR && (
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <select className="input-field" style={{ margin: 0, width: 'auto' }} value={month} onChange={e => setMonth(Number(e.target.value))}>
              {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
            </select>
            <select className="input-field" style={{ margin: 0, width: 'auto' }} value={year} onChange={e => setYear(Number(e.target.value))}>
              {[2025, 2026, 2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
            <button className="btn btn-primary" onClick={runPayroll} disabled={runLoading}>
              {runLoading ? 'Processing...' : `Run Payroll — ${MONTHS[month - 1]} ${year}`}
            </button>
          </div>
        )}
      </div>

      {message && (
        <div className={`alert-${message.includes('failed') || message.includes('Failed') ? 'error' : 'success'}`} style={{ marginBottom: '1rem' }}>
          {message}
        </div>
      )}

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        {loading ? (
          <div className="page-loader">Loading payroll...</div>
        ) : payrolls.length === 0 ? (
          <div className="empty-state">
            <p>{isHR ? `No payroll records for ${MONTHS[month - 1]} ${year}. Run payroll to generate.` : 'No payslips available yet.'}</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  {isHR && <th>Employee</th>}
                  <th>Month / Year</th>
                  <th>Gross</th>
                  <th>Deductions</th>
                  <th>Net Pay</th>
                  <th>Working Days</th>
                  <th>Present Days</th>
                  <th>Status</th>
                  {isHR && <th style={{ textAlign: 'right' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {payrolls.map(p => (
                  <tr key={p._id}>
                    {isHR && <td>{getEmployeeName(p.employee)}</td>}
                    <td>{MONTHS[(p.month || 1) - 1]} {p.year}</td>
                    <td>₹{(p.grossEarnings || 0).toLocaleString('en-IN')}</td>
                    <td>₹{(p.totalDeductions || 0).toLocaleString('en-IN')}</td>
                    <td style={{ fontWeight: 600 }}>₹{(p.netPay || 0).toLocaleString('en-IN')}</td>
                    <td>{p.workingDays ?? '—'}</td>
                    <td>{p.presentDays ?? '—'}</td>
                    <td>{statusBadge(p.status)}</td>
                    {isHR && (
                      <td style={{ textAlign: 'right' }}>
                        {p.status === 'processed' && (
                          <button className="icon-btn" title="Approve" style={{ color: '#10b981' }} onClick={() => approvePayroll(p._id)}>
                            <CheckCircle size={16} />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Payroll;
