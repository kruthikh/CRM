import React, { useContext } from 'react';
import CrudPage from '../components/CrudPage';
import { AuthContext } from '../context/AuthContext';

const statusBadge = (val) => {
  const colors = { active: '#10b981', on_leave: '#f59e0b', notice_period: '#f97316', terminated: '#ef4444', resigned: '#6b7280' };
  return <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>{val?.replace('_', ' ') || '—'}</span>;
};

const Employees = () => {
  const { user } = useContext(AuthContext);
  const isHR = ['super_admin', 'hr_manager', 'hr_executive'].includes(user?.role);

  return (
    <CrudPage
      title="Employees"
      subtitle="Manage your company's workforce and HR records"
      apiPath="/employees"
      readOnly={!isHR}
      columns={[
        { key: 'employeeCode', label: 'Emp Code' },
        { key: 'firstName', label: 'First Name' },
        { key: 'lastName', label: 'Last Name' },
        { key: 'department', label: 'Department' },
        { key: 'designation', label: 'Designation' },
        { key: 'employmentType', label: 'Type', render: (v) => v?.replace('_', ' ') || '—' },
        { key: 'status', label: 'Status', render: statusBadge },
      ]}
      formFields={[
        { key: 'firstName', label: 'First Name', required: true },
        { key: 'lastName', label: 'Last Name', required: true },
        { key: 'email', label: 'Email', type: 'email', required: true },
        { key: 'phone', label: 'Phone' },
        { key: 'department', label: 'Department', type: 'select', options: ['Engineering', 'HR', 'Sales', 'Marketing', 'Finance', 'Operations', 'Design', 'Support'], required: true },
        { key: 'designation', label: 'Designation', required: true },
        { key: 'employmentType', label: 'Employment Type', type: 'select', options: ['full_time', 'part_time', 'contract', 'intern'] },
        { key: 'joiningDate', label: 'Joining Date', type: 'date', required: true },
        { key: 'ctc', label: 'Annual CTC (₹)', type: 'number' },
        { key: 'location', label: 'Location' },
        { key: 'status', label: 'Status', type: 'select', options: ['active', 'on_leave', 'notice_period', 'terminated', 'resigned'] },
        { key: 'userPassword', label: 'User Account Password (leave blank to skip)' },
      ]}
      defaultValues={{ status: 'active', employmentType: 'full_time' }}
    />
  );
};

export default Employees;
