import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Eye, EyeOff } from 'lucide-react';
import logo from '../assets/logo.png';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    const result = await login(email, password);
    setIsLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left animate-fade-in">
        <div className="login-form-wrapper">
          <div className="login-header">
            <img src={logo} alt="CRM Logo" className="login-logo" />
            <h1>Welcome Back</h1>
            <p>Sign in to your Consultancy CRM</p>
          </div>

          <form onSubmit={handleSubmit} className="glass-panel login-form">
            {error && <div className="alert-error">{error}</div>}

            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                className="input-field"
                placeholder="admin@crm.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input-field"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="pw-toggle"
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={isLoading}>
              <LogIn size={20} />
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>

            <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Default: <strong>admin@crm.com</strong> / <strong>admin1234</strong>
              <br/><br/>
              <span style={{ fontSize: '0.9rem' }}>Don't have an account? <Link to="/signup" style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: 'bold' }}>Sign Up</Link></span>
            </p>
          </form>
        </div>
      </div>

      <div className="login-right">
        <div className="login-right-content">
          <h2>Consultancy CRM</h2>
          <p>Manage your leads, clients, invoices, employees, and more — all in one premium dashboard.</p>
          <div className="login-features">
            <span>✦ Lead Pipeline</span>
            <span>✦ Invoice Management</span>
            <span>✦ Employee HR</span>
            <span>✦ Real-time Dashboard</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
