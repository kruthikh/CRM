import React, { useContext } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { AuthContext } from '../context/AuthContext';
import { Search, Bell } from 'lucide-react';

const Layout = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-search">
            <Search size={18} className="topbar-search-icon" />
            <input type="text" placeholder="Search..." className="input-field topbar-input" />
          </div>
          <div className="topbar-right">
            <button className="topbar-bell">
              <Bell size={20} />
              <span className="topbar-bell-dot"></span>
            </button>
            <div className="topbar-user">
              <div style={{ textAlign: 'right' }}>
                <p className="topbar-user-name">{user?.firstName} {user?.lastName}</p>
                <p className="topbar-user-role">{user?.role?.replace('_', ' ')}</p>
              </div>
              <div className="avatar-md">
                {(user?.firstName || 'A').charAt(0)}
              </div>
            </div>
          </div>
        </header>
        <div className="page-content animate-fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default Layout;
