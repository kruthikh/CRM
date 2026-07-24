import React from 'react';
import CrudPage from '../components/CrudPage';

const statusBadge = (val) => {
  const colors = { New: '#6366f1', Contacted: '#f59e0b', Qualified: '#10b981', 'Proposal Sent': '#3b82f6', Negotiation: '#8b5cf6', Won: '#10b981', Lost: '#ef4444' };
  return <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>{val || '—'}</span>;
};

const Leads = () => (
  <CrudPage
    title="Leads"
    subtitle="Track and manage your prospective clients"
    apiPath="/leads"
    columns={[
      { key: 'firstName', label: 'First Name' },
      { key: 'lastName', label: 'Last Name' },
      { key: 'company', label: 'Company' },
      { key: 'stage', label: 'Stage', render: statusBadge },
      { key: 'score', label: 'Score', render: (v) => <span style={{ textTransform: 'capitalize' }}>{v || 'cold'}</span> },
      { key: 'source', label: 'Source' },
      { key: 'estimatedValue', label: 'Value', render: (v) => `₹${(v || 0).toLocaleString('en-IN')}` },
    ]}
    formFields={[
      { key: 'firstName', label: 'First Name', required: true },
      { key: 'lastName', label: 'Last Name', required: true },
      { key: 'email', label: 'Email', type: 'email' },
      { key: 'phone', label: 'Phone' },
      { key: 'company', label: 'Company' },
      { key: 'designation', label: 'Designation' },
      { key: 'website', label: 'Website' },
      { key: 'industry', label: 'Industry', type: 'select', options: ['IT', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Education', 'Real Estate', 'Other'] },
      { key: 'source', label: 'Source', type: 'select', options: ['Referral', 'Website', 'Cold Call', 'LinkedIn', 'Event', 'Email Campaign', 'Partner', 'Other'] },
      { key: 'stage', label: 'Stage', type: 'select', options: ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'] },
      { key: 'score', label: 'Score', type: 'select', options: ['hot', 'warm', 'cold'] },
      { key: 'estimatedValue', label: 'Estimated Value (₹)', type: 'number' },
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ]}
    defaultValues={{ source: 'Website', stage: 'New', score: 'cold', industry: 'Other', estimatedValue: 0 }}
  />
);

export default Leads;
