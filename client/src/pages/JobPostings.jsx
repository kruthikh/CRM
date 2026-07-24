import React from 'react';
import CrudPage from '../components/CrudPage';

const statusBadge = (val) => {
  const colors = { draft: '#9ca3af', published: '#10b981', closed: '#ef4444', on_hold: '#f59e0b' };
  return <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>{val?.replace('_', ' ')?.toUpperCase() || '—'}</span>;
};

const JobPostings = () => (
  <CrudPage
    title="Job Postings"
    subtitle="Manage open positions and job boards"
    apiPath="/job-postings"
    columns={[
      { key: 'title', label: 'Job Title' },
      { key: 'department', label: 'Department' },
      { key: 'type', label: 'Type', render: (v) => v?.replace('_', ' ') || '—' },
      { key: 'location', label: 'Location' },
      { key: 'openings', label: 'Openings' },
      { key: 'applications', label: 'Applications' },
      { key: 'status', label: 'Status', render: statusBadge },
    ]}
    formFields={[
      { key: 'title', label: 'Job Title', required: true },
      { key: 'department', label: 'Department', type: 'select', options: ['Engineering', 'HR', 'Sales', 'Marketing', 'Finance', 'Operations', 'Design', 'Support'], required: true },
      { key: 'type', label: 'Job Type', type: 'select', options: ['full_time', 'part_time', 'contract', 'internship'] },
      { key: 'location', label: 'Location' },
      { key: 'openings', label: 'Openings', type: 'number' },
      { key: 'experienceMin', label: 'Min Experience (Yrs)', type: 'number' },
      { key: 'experienceMax', label: 'Max Experience (Yrs)', type: 'number' },
      { key: 'visibility', label: 'Visibility', type: 'select', options: ['internal', 'public'] },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'requirements', label: 'Requirements', type: 'textarea' },
      { key: 'status', label: 'Status', type: 'select', options: ['draft', 'published', 'closed', 'on_hold'] },
    ]}
    defaultValues={{ status: 'draft', type: 'full_time', visibility: 'public', openings: 1, experienceMin: 0 }}
  />
);

export default JobPostings;
