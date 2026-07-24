import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { Save } from 'lucide-react';

const Settings = () => {
  const [settings, setSettings] = useState({
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    companyWebsite: '',
    companyAddress: { street: '', city: '', state: '', country: '', postalCode: '' },
    defaultCurrency: 'INR',
    taxId: '',
    fiscalYearStart: 'April',
    emailNotifications: true,
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [id, setId] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await api.get('/settings');
        if (data.data && data.data.length > 0) {
          const s = data.data[0];
          setId(s._id);
          setSettings({
            companyName: s.companyName || '',
            companyEmail: s.companyEmail || '',
            companyPhone: s.companyPhone || '',
            companyWebsite: s.companyWebsite || '',
            companyAddress: s.companyAddress || { street: '', city: '', state: '', country: '', postalCode: '' },
            defaultCurrency: s.defaultCurrency || 'INR',
            taxId: s.taxId || '',
            fiscalYearStart: s.fiscalYearStart || 'April',
            emailNotifications: s.emailNotifications ?? true,
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.startsWith('address.')) {
      const field = name.split('.')[1];
      setSettings(prev => ({
        ...prev,
        companyAddress: { ...prev.companyAddress, [field]: value }
      }));
    } else {
      setSettings(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      if (id) {
        await api.patch(`/settings/${id}`, settings);
      } else {
        const { data } = await api.post('/settings', settings);
        setId(data.data._id);
      }
      setMessage('Settings saved successfully!');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save settings.');
    }
  };

  if (loading) return <div className="page-loader">Loading settings...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>System Settings</h1>
          <p>Manage your company preferences and system defaults.</p>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', maxWidth: '900px' }}>
        {message && <div className={message.includes('success') ? 'alert-success' : 'alert-error'} style={{ marginBottom: '1.5rem' }}>{message}</div>}
        
        <form onSubmit={handleSubmit}>
          <h3 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>Company Profile</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="input-group">
              <label>Company Name</label>
              <input type="text" name="companyName" value={settings.companyName} onChange={handleChange} className="input-field" required />
            </div>
            <div className="input-group">
              <label>Company Email</label>
              <input type="email" name="companyEmail" value={settings.companyEmail} onChange={handleChange} className="input-field" required />
            </div>
            <div className="input-group">
              <label>Company Phone</label>
              <input type="text" name="companyPhone" value={settings.companyPhone} onChange={handleChange} className="input-field" />
            </div>
            <div className="input-group">
              <label>Company Website</label>
              <input type="text" name="companyWebsite" value={settings.companyWebsite} onChange={handleChange} className="input-field" />
            </div>
            <div className="input-group">
              <label>Tax ID / GSTIN</label>
              <input type="text" name="taxId" value={settings.taxId} onChange={handleChange} className="input-field" />
            </div>
          </div>

          <h3 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>Company Address</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
              <label>Street Address</label>
              <input type="text" name="address.street" value={settings.companyAddress?.street || ''} onChange={handleChange} className="input-field" />
            </div>
            <div className="input-group">
              <label>City</label>
              <input type="text" name="address.city" value={settings.companyAddress?.city || ''} onChange={handleChange} className="input-field" />
            </div>
            <div className="input-group">
              <label>State / Province</label>
              <input type="text" name="address.state" value={settings.companyAddress?.state || ''} onChange={handleChange} className="input-field" />
            </div>
            <div className="input-group">
              <label>Country</label>
              <input type="text" name="address.country" value={settings.companyAddress?.country || ''} onChange={handleChange} className="input-field" />
            </div>
            <div className="input-group">
              <label>Postal Code</label>
              <input type="text" name="address.postalCode" value={settings.companyAddress?.postalCode || ''} onChange={handleChange} className="input-field" />
            </div>
          </div>

          <h3 style={{ marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-color)' }}>System Preferences</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="input-group">
              <label>Default Currency</label>
              <select name="defaultCurrency" value={settings.defaultCurrency} onChange={handleChange} className="input-field">
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div className="input-group">
              <label>Fiscal Year Start</label>
              <select name="fiscalYearStart" value={settings.fiscalYearStart} onChange={handleChange} className="input-field">
                <option value="January">January</option>
                <option value="April">April</option>
                <option value="July">July</option>
              </select>
            </div>
            <div className="input-group" style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" name="emailNotifications" checked={settings.emailNotifications} onChange={handleChange} style={{ width: '1.1rem', height: '1.1rem' }} />
                Enable System Email Notifications
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary">
              <Save size={18} /> Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;
