import React, { useContext } from 'react';
import CrudPage from '../components/CrudPage';
import { AuthContext } from '../context/AuthContext';

const ratingStars = (val) => {
  if (!val) return '—';
  const stars = '★'.repeat(val) + '☆'.repeat(5 - val);
  const color = val >= 4 ? '#10b981' : val >= 3 ? '#f59e0b' : '#ef4444';
  return <span style={{ color, fontSize: '1rem' }}>{stars} ({val}/5)</span>;
};

const statusBadge = (val) => {
  const colors = {
    draft: '#6b7280',
    self_review_pending: '#f59e0b',
    manager_review_pending: '#3b82f6',
    completed: '#10b981',
  };
  return (
    <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>
      {val?.replace(/_/g, ' ') || '—'}
    </span>
  );
};

const Performance = () => {
  const { user } = useContext(AuthContext);
  const isHR = ['super_admin', 'hr_manager', 'hr_executive'].includes(user?.role);

  return (
    <CrudPage
      title="Performance Reviews"
      subtitle="Manage employee performance evaluation cycles"
      apiPath="/performance"
      readOnly={!isHR}
      columns={[
        { key: 'employee', label: 'Employee' },
        { key: 'cycle', label: 'Review Cycle' },
        { key: 'finalRating', label: 'Rating', render: ratingStars },
        { key: 'finalStatus', label: 'Status', render: statusBadge },
      ]}
      formFields={[
        { key: 'employee', label: 'Employee', type: 'async-select', apiPath: '/employees', labelKey: (opt) => `${opt.firstName} ${opt.lastName} (${opt.department || ''})`, required: true },
        { key: 'cycle', label: 'Review Cycle (e.g. Q2 2026)', required: true },
        { key: 'finalRating', label: 'Final Rating (1-5)', type: 'number' },
        { key: 'finalStatus', label: 'Status', type: 'select', options: ['draft', 'self_review_pending', 'manager_review_pending', 'completed'] },
      ]}
      defaultValues={{ finalStatus: 'draft' }}
    />
  );
};

export default Performance;
