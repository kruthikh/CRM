import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { Bell, CheckCheck, Check, Trash2 } from 'lucide-react';

const typeColors = {
  leave_request: '#f59e0b',
  leave_approved: '#10b981',
  leave_rejected: '#ef4444',
  payroll_processed: '#6366f1',
  review_due: '#3b82f6',
  interview_scheduled: '#8b5cf6',
  offer_letter: '#10b981',
  deal_won: '#10b981',
  deal_lost: '#ef4444',
  task_due: '#f97316',
  system: '#6b7280',
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [filter, setFilter] = useState('all');

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/notifications', { params: { limit: 50, sort: '-createdAt' } });
      setNotifications(data.data || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/mark-all-read');
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const displayed = filter === 'unread'
    ? notifications.filter(n => !n.isRead)
    : notifications;

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(mins / 60);
    const days = Math.floor(hrs / 24);
    if (days > 0) return `${days}d ago`;
    if (hrs > 0) return `${hrs}h ago`;
    if (mins > 0) return `${mins}m ago`;
    return 'Just now';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          <p>Your alerts and updates{unreadCount > 0 ? ` — ${unreadCount} unread` : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('all')}
          >
            All ({notifications.length})
          </button>
          <button
            className={`btn ${filter === 'unread' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilter('unread')}
          >
            Unread ({unreadCount})
          </button>
          {unreadCount > 0 && (
            <button className="btn btn-secondary" onClick={markAllRead}>
              <CheckCheck size={16} /> Mark All Read
            </button>
          )}
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '1rem' }}>
        {loading ? (
          <div className="page-loader">Loading notifications...</div>
        ) : displayed.length === 0 ? (
          <div className="empty-state" style={{ padding: '3rem', textAlign: 'center' }}>
            <Bell size={48} style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }} />
            <p style={{ color: 'var(--text-secondary)' }}>
              {filter === 'unread' ? 'No unread notifications.' : 'No notifications yet.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
            {displayed.map(n => (
              <div
                key={n._id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '1rem',
                  padding: '1rem',
                  borderBottom: '1px solid var(--border-color)',
                  backgroundColor: n.isRead ? 'transparent' : 'var(--primary-color)08',
                  transition: 'background 0.2s',
                }}
              >
                <div
                  style={{
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    backgroundColor: typeColors[n.type] || '#6b7280',
                    flexShrink: 0,
                    marginTop: '5px',
                    opacity: n.isRead ? 0.3 : 1,
                  }}
                />
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: n.isRead ? 400 : 600, marginBottom: '0.25rem', fontSize: '0.9rem' }}>
                    {n.title}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                    {n.message}
                  </p>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                    {timeAgo(n.createdAt)}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexShrink: 0 }}>
                  {!n.isRead && (
                    <button
                      className="icon-btn"
                      title="Mark as read"
                      onClick={() => markAsRead(n._id)}
                    >
                      <Check size={15} />
                    </button>
                  )}
                  <button
                    className="icon-btn danger"
                    title="Delete"
                    onClick={() => deleteNotification(n._id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
