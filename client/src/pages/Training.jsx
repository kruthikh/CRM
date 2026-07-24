import React, { useContext } from 'react';
import CrudPage from '../components/CrudPage';
import { AuthContext } from '../context/AuthContext';

const statusBadge = (val) => {
  const colors = { upcoming: '#3b82f6', ongoing: '#f59e0b', completed: '#10b981', cancelled: '#ef4444' };
  return <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>{val?.toUpperCase() || '—'}</span>;
};

const Training = () => {
  const { user } = useContext(AuthContext);
  const isHR = ['super_admin', 'hr_manager', 'hr_executive'].includes(user?.role);

  return (
    <CrudPage
      title="Training Programs"
      subtitle="Manage employee training and development"
      apiPath="/training"
      readOnly={!isHR}
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'category', label: 'Category' },
        { key: 'format', label: 'Format', render: (v) => v?.replace('_', ' ') || '—' },
        { key: 'startDate', label: 'Start Date', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
        { key: 'duration', label: 'Duration (hrs)' },
        { key: 'status', label: 'Status', render: statusBadge },
      ]}
      formFields={[
        { key: 'title', label: 'Title', required: true },
        { key: 'category', label: 'Category', type: 'select', options: ['Technical', 'Soft Skills', 'Compliance', 'Leadership'] },
        { key: 'provider', label: 'Provider' },
        { key: 'format', label: 'Format', type: 'select', options: ['online', 'classroom', 'self_paced', 'workshop'] },
        { key: 'duration', label: 'Duration (hours)', type: 'number' },
        { key: 'startDate', label: 'Start Date', type: 'date' },
        { key: 'endDate', label: 'End Date', type: 'date' },
        { key: 'cost', label: 'Cost (₹)', type: 'number' },
        { key: 'maxParticipants', label: 'Max Participants', type: 'number' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'status', label: 'Status', type: 'select', options: ['upcoming', 'ongoing', 'completed', 'cancelled'] },
      ]}
      defaultValues={{ status: 'upcoming', format: 'online', duration: 0, cost: 0 }}
    />
  );
};

export default Training;
