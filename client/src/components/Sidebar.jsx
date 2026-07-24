import React, { useContext } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Briefcase, FileText, Settings, LogOut,
  UserCheck, ClipboardList, DollarSign, CalendarDays, GraduationCap,
  Building2, Star, Bell
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import logo from '../assets/logo.png';

const Sidebar = () => {
  const { logout, user } = useContext(AuthContext);

  const navSections = [
    {
      title: 'Main',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={19} /> },
      ],
    },
    {
      title: 'Sales & CRM',
      allowedRoles: ['super_admin', 'sales_manager', 'sales_executive'],
      items: [
        { name: 'Leads', path: '/leads', icon: <Users size={19} /> },
        { name: 'Opportunities', path: '/opportunities', icon: <Briefcase size={19} /> },
        { name: 'Clients', path: '/clients', icon: <Building2 size={19} /> },
        { name: 'Proposals', path: '/proposals', icon: <ClipboardList size={19} /> },
        { name: 'Invoices', path: '/invoices', icon: <FileText size={19} /> },
      ],
    },
    {
      title: 'HR & People',
      items: [
        { name: 'Employees', path: '/employees', icon: <UserCheck size={19} />, allowedRoles: ['super_admin', 'hr_manager', 'hr_executive'] },
        { name: 'Attendance', path: '/attendance', icon: <CalendarDays size={19} /> },
        { name: 'Leave', path: '/leave', icon: <CalendarDays size={19} /> },
        { name: 'Payroll', path: '/payroll', icon: <DollarSign size={19} /> },
        { name: 'Performance', path: '/performance', icon: <Star size={19} /> },
        { name: 'Training', path: '/training', icon: <GraduationCap size={19} /> },
      ],
    },
    {
      title: 'Recruitment',
      allowedRoles: ['super_admin', 'hr_manager', 'hr_executive'],
      items: [
        { name: 'Candidates', path: '/candidates', icon: <Users size={19} /> },
        { name: 'Job Postings', path: '/job-postings', icon: <ClipboardList size={19} /> },
      ],
    },
    {
      title: 'System',
      items: [
        { name: 'Notifications', path: '/notifications', icon: <Bell size={19} /> },
        { name: 'Settings', path: '/settings', icon: <Settings size={19} /> },
      ],
    },
  ];

  const hasAccess = (allowedRoles) => {
    if (!allowedRoles) return true;
    if (!user || !user.role) return false;
    return allowedRoles.includes(user.role);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <img src={logo} alt="Logo" className="sidebar-logo" />
        <h2>ConsultCRM</h2>
      </div>

      <nav className="sidebar-nav">
        {navSections
          .filter(section => hasAccess(section.allowedRoles))
          .map((section) => {
            const filteredItems = section.items.filter(item => hasAccess(item.allowedRoles));
            if (filteredItems.length === 0) return null;
            return (
              <div key={section.title} className="sidebar-section">
                <span className="sidebar-section-title">{section.title}</span>
                {filteredItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  >
                    {item.icon}
                    <span>{item.name}</span>
                  </NavLink>
                ))}
              </div>
            );
          })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="avatar-sm">
            {(user?.firstName || 'A').charAt(0)}
          </div>
          <div>
            <p className="sidebar-user-name">{user?.firstName} {user?.lastName}</p>
            <p className="sidebar-user-role">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
        <button onClick={logout} className="sidebar-logout" title="Logout">
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
