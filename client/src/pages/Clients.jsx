import React from 'react';
import CrudPage from '../components/CrudPage';

const statusBadge = (val) => {
  const colors = { active: '#10b981', inactive: '#ef4444', prospect: '#f59e0b', churned: '#6b7280' };
  return (
    <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>
      {val || '—'}
    </span>
  );
};

const Clients = () => (
  <CrudPage
    title="Clients"
    subtitle="Manage your active and past clients"
    apiPath="/clients"
    columns={[
      { key: 'companyName', label: 'Company' },
      {
        key: 'contacts',
        label: 'Primary Contact',
        render: (contacts) => {
          if (!contacts || contacts.length === 0) return '—';
          const primary = contacts.find(c => c.isPrimary) || contacts[0];
          return primary ? primary.name : '—';
        },
      },
      {
        key: 'contacts',
        label: 'Email',
        render: (contacts) => {
          if (!contacts || contacts.length === 0) return '—';
          const primary = contacts.find(c => c.isPrimary) || contacts[0];
          return primary?.email || '—';
        },
      },
      { key: 'industry', label: 'Industry' },
      { key: 'status', label: 'Status', render: statusBadge },
      { key: 'contractValue', label: 'Contract Value', render: (v) => v ? `₹${v.toLocaleString('en-IN')}` : '—' },
    ]}
    formFields={[
      { key: 'companyName', label: 'Company Name', required: true },
      { key: 'contactName', label: 'Primary Contact Name', required: true },
      { key: 'contactEmail', label: 'Contact Email', type: 'email' },
      { key: 'contactPhone', label: 'Contact Phone' },
      { key: 'industry', label: 'Industry', type: 'select', options: ['IT', 'Finance', 'Healthcare', 'Retail', 'Manufacturing', 'Education', 'Real Estate', 'Other'] },
      { key: 'status', label: 'Status', type: 'select', options: ['active', 'inactive', 'prospect', 'churned'] },
      { key: 'website', label: 'Website' },
      { key: 'gstin', label: 'GSTIN / Tax ID' },
      { key: 'contractValue', label: 'Contract Value (₹)', type: 'number' },
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ]}
    defaultValues={{ status: 'active', contractValue: 0 }}
  />
);

export default Clients;
