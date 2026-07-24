import React from 'react';
import CrudPage from '../components/CrudPage';

const statusBadge = (val) => {
  const colors = { Draft: '#6b7280', Sent: '#3b82f6', 'Partially Paid': '#f59e0b', Paid: '#10b981', Overdue: '#ef4444', Cancelled: '#6b7280' };
  return <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>{val || '—'}</span>;
};

const Invoices = () => (
  <CrudPage
    title="Invoices"
    subtitle="Manage billing and view payment statuses"
    apiPath="/invoices"
    columns={[
      { key: 'invoiceNumber', label: 'Invoice #' },
      { key: 'client', label: 'Client', render: (val) => val?.companyName || '—' },
      { key: 'grandTotal', label: 'Total', render: (v) => `₹${(v || 0).toLocaleString('en-IN')}` },
      { key: 'balanceDue', label: 'Balance Due', render: (v) => `₹${(v || 0).toLocaleString('en-IN')}` },
      { key: 'status', label: 'Status', render: statusBadge },
      { key: 'dueDate', label: 'Due Date', render: (v) => v ? new Date(v).toLocaleDateString() : '—' },
    ]}
    formFields={[
      { key: 'invoiceNumber', label: 'Invoice Number (leave blank to auto-generate)' },
      { key: 'client', label: 'Client', type: 'async-select', apiPath: '/clients', labelKey: 'companyName', required: true },
      { key: 'issueDate', label: 'Issue Date', type: 'date', required: true },
      { key: 'dueDate', label: 'Due Date', type: 'date', required: true },
      { key: 'subtotal', label: 'Subtotal (₹)', type: 'number' },
      { key: 'totalTax', label: 'Total Tax (₹)', type: 'number' },
      { key: 'grandTotal', label: 'Grand Total (₹)', type: 'number' },
      { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Sent', 'Partially Paid', 'Paid', 'Overdue', 'Cancelled'] },
      { key: 'notes', label: 'Notes', type: 'textarea' },
    ]}
    defaultValues={{ status: 'Draft', subtotal: 0, totalTax: 0, grandTotal: 0 }}
  />
);

export default Invoices;
