import React, { useEffect, useState, useCallback, useContext } from 'react';
import api from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import {
  DollarSign, Users, Briefcase, FileText, CheckCircle, Bell,
  UserCheck, TrendingUp, CalendarCheck, LogIn, LogOut
} from 'lucide-react';

const StatCard = ({ title, value, icon, color, subtitle }) => (
  <div className="stat-card glass-panel">
    <div className="stat-card-header">
      <p className="stat-label">{title}</p>
      <div className="stat-icon" style={{ backgroundColor: `${color}20`, color }}>
        {icon}
      </div>
    </div>
    <h2 className="stat-value">{value}</h2>
    {subtitle && <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>{subtitle}</p>}
  </div>
);

const HR_ROLES = ['super_admin', 'hr_manager', 'hr_executive'];
const SALES_ROLES = ['super_admin', 'sales_manager', 'sales_executive'];

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkInLoading, setCheckInLoading] = useState(false);
  const isEmployee = user?.role === 'employee';
  const isHR = HR_ROLES.includes(user?.role);
  const isSales = SALES_ROLES.includes(user?.role);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/dashboard/stats');
      setStats(data.data);
    } catch (err) {
      console.error('Dashboard fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const handleCheckIn = async () => {
    setCheckInLoading(true);
    try {
      await api.post('/attendance/check-in');
      fetchStats();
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
      fetchStats();
    } catch (err) {
      alert(err.response?.data?.message || 'Check-out failed.');
    } finally {
      setCheckInLoading(false);
    }
  };

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  if (loading) return <div className="page-loader">Loading dashboard...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.firstName}!</h1>
          <p>{today}</p>
        </div>
        {isEmployee && (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {!stats?.checkedInToday && (
              <button className="btn btn-primary" onClick={handleCheckIn} disabled={checkInLoading}>
                <LogIn size={18} /> {checkInLoading ? 'Processing...' : 'Check In'}
              </button>
            )}
            {stats?.checkedInToday && stats?.attendanceStatus !== 'checked_out' && (
              <button className="btn btn-secondary" onClick={handleCheckOut} disabled={checkInLoading}>
                <LogOut size={18} /> {checkInLoading ? 'Processing...' : 'Check Out'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Employee view */}
      {isEmployee && (
        <>
          <div className="stats-grid">
            <StatCard
              title="Today's Status"
              value={stats?.attendanceStatus?.replace('_', ' ') || 'Not Recorded'}
              icon={<CalendarCheck size={22} />}
              color="#6366f1"
            />
            <StatCard
              title="Unread Notifications"
              value={stats?.unreadNotifications || 0}
              icon={<Bell size={22} />}
              color="#f59e0b"
            />
          </div>
          <div className="glass-panel" style={{ padding: '1.5rem', marginTop: '1rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>Quick Links</h3>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {[
                { label: 'Apply for Leave', path: '/leave', color: '#10b981' },
                { label: 'View Payslips', path: '/payroll', color: '#6366f1' },
                { label: 'Attendance', path: '/attendance', color: '#f59e0b' },
                { label: 'Performance', path: '/performance', color: '#3b82f6' },
                { label: 'Notifications', path: '/notifications', color: '#ec4899' },
              ].map(link => (
                <a
                  key={link.path}
                  href={link.path}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '0.75rem 1.25rem',
                    backgroundColor: `${link.color}15`,
                    color: link.color,
                    border: `1px solid ${link.color}30`,
                    borderRadius: 'var(--radius-md)',
                    textDecoration: 'none',
                    fontWeight: 500,
                    fontSize: '0.85rem',
                    transition: 'background 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = `${link.color}25`}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = `${link.color}15`}
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Admin / HR / Sales view */}
      {!isEmployee && (
        <>
          <div className="stats-grid">
            {(isSales || !isHR) && (
              <>
                <StatCard title="Total Revenue" value={`₹${(stats?.totalRevenue || 0).toLocaleString('en-IN')}`} icon={<DollarSign size={22} />} color="#6366f1" />
                <StatCard title="Active Clients" value={stats?.totalClients || 0} icon={<Users size={22} />} color="#ec4899" />
                <StatCard title="Active Leads" value={stats?.totalLeads || 0} icon={<Briefcase size={22} />} color="#f59e0b" />
                <StatCard title="Total Invoices" value={stats?.totalInvoices || 0} icon={<FileText size={22} />} color="#10b981" />
              </>
            )}
            {isHR && (
              <>
                <StatCard title="Total Employees" value={stats?.totalEmployees || 0} icon={<UserCheck size={22} />} color="#6366f1" />
                <StatCard
                  title="Present Today"
                  value={`${stats?.attendanceSummary?.presentToday || 0} / ${stats?.attendanceSummary?.total || 0}`}
                  icon={<CalendarCheck size={22} />}
                  color="#10b981"
                  subtitle="employees present"
                />
                <StatCard title="Unread Notifications" value={stats?.unreadNotifications || 0} icon={<Bell size={22} />} color="#f59e0b" />
                <StatCard title="Active Leads" value={stats?.totalLeads || 0} icon={<TrendingUp size={22} />} color="#3b82f6" />
              </>
            )}
          </div>

          <div className="dashboard-grid">
            <div className="glass-panel dashboard-chart">
              <h3>Revenue Overview</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                Monthly revenue performance (₹{(stats?.totalRevenue || 0).toLocaleString('en-IN')} total)
              </p>
              <div className="chart-bars">
                {[45, 62, 38, 71, 58, 80, 53].map((h, i) => (
                  <div key={i} className="chart-bar-col">
                    <div
                      className="chart-bar"
                      style={{ height: `${h}%` }}
                      onMouseEnter={e => e.currentTarget.style.opacity = '1'}
                      onMouseLeave={e => e.currentTarget.style.opacity = '0.75'}
                    />
                    <span className="chart-label">
                      {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel dashboard-activity">
              <h3>Business Summary</h3>
              <div className="quick-stats-list">
                <div className="quick-stat-item">
                  <TrendingUp size={18} style={{ color: 'var(--success-color)' }} />
                  <span>₹{(stats?.totalRevenue || 0).toLocaleString('en-IN')} total revenue</span>
                </div>
                <div className="quick-stat-item">
                  <Users size={18} style={{ color: 'var(--primary-color)' }} />
                  <span>{stats?.totalClients || 0} active clients</span>
                </div>
                <div className="quick-stat-item">
                  <Briefcase size={18} style={{ color: '#f59e0b' }} />
                  <span>{stats?.totalLeads || 0} leads in pipeline</span>
                </div>
                <div className="quick-stat-item">
                  <FileText size={18} style={{ color: 'var(--secondary-color)' }} />
                  <span>{stats?.totalInvoices || 0} invoices generated</span>
                </div>
                {isHR && (
                  <>
                    <div className="quick-stat-item">
                      <UserCheck size={18} style={{ color: '#6366f1' }} />
                      <span>{stats?.totalEmployees || 0} total employees</span>
                    </div>
                    <div className="quick-stat-item">
                      <CheckCircle size={18} style={{ color: '#10b981' }} />
                      <span>{stats?.attendanceSummary?.presentToday || 0} present today</span>
                    </div>
                  </>
                )}
                <div className="quick-stat-item">
                  <Bell size={18} style={{ color: '#ec4899' }} />
                  <span>{stats?.unreadNotifications || 0} unread notifications</span>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
