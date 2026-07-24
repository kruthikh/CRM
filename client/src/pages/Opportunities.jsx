import React from 'react';
import CrudPage from '../components/CrudPage';

const stageBadge = (val) => {
  const colors = { Qualification: '#6366f1', 'Needs Analysis': '#f59e0b', Proposal: '#3b82f6', Negotiation: '#ec4899', Won: '#10b981', Lost: '#ef4444' };
  return <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>{val || '—'}</span>;
};

const Opportunities = () => (
  <CrudPage
    title="Opportunities"
    subtitle="Manage your sales pipeline and deal flow"
    apiPath="/opportunities"
    columns={[
      { key: 'title', label: 'Title' },
      { key: 'client', label: 'Client', render: (c) => c?.companyName || '—' },
      { key: 'stage', label: 'Stage', render: stageBadge },
      { key: 'value', label: 'Value', render: (v) => `₹${(v || 0).toLocaleString('en-IN')}` },
      { key: 'probability', label: 'Probability', render: (v) => `${v || 0}%` },
      { key: 'expectedCloseDate', label: 'Close Date', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
    ]}
    formFields={[
      { key: 'title', label: 'Title', required: true },
      { key: 'client', label: 'Client', type: 'async-select', apiPath: '/clients', labelKey: 'companyName' },
      { key: 'stage', label: 'Stage', type: 'select', options: ['Qualification', 'Needs Analysis', 'Proposal', 'Negotiation', 'Won', 'Lost'] },
      { key: 'value', label: 'Deal Value (₹)', type: 'number', required: true },
      { key: 'probability', label: 'Probability (%)', type: 'number' },
      { key: 'expectedCloseDate', label: 'Expected Close Date', type: 'date' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ]}
    defaultValues={{ stage: 'Qualification', probability: 20, value: 0 }}
  />
);

export default Opportunities;
