import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2, X } from 'lucide-react';

const statusBadge = (val) => {
  const colors = { Draft: '#9ca3af', Sent: '#3b82f6', Viewed: '#f59e0b', Accepted: '#10b981', Rejected: '#ef4444' };
  return <span className="badge" style={{ backgroundColor: `${colors[val] || '#6b7280'}20`, color: colors[val] || '#6b7280' }}>{val?.toUpperCase() || '—'}</span>;
};

const Proposals = () => {
  const [items, setItems] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [error, setError] = useState('');
  
  const defaultFormData = { title: '', client: '', status: 'Draft', validUntil: '', notes: '', lineItems: [{ description: '', quantity: 1, unitPrice: 0, discount: 0, taxRate: 18 }] };
  const [formData, setFormData] = useState(defaultFormData);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/proposals', { params: { limit: 100 } });
      setItems(data.data || []);
      const clientsRes = await api.get('/clients', { params: { limit: 100 } });
      setClients(clientsRes.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const openCreate = () => { setEditItem(null); setFormData(defaultFormData); setError(''); setShowModal(true); };
  
  const openEdit = (item) => {
    setEditItem(item);
    setFormData({
      title: item.title,
      client: item.client?._id || item.client,
      status: item.status,
      validUntil: item.validUntil ? item.validUntil.split('T')[0] : '',
      notes: item.notes || '',
      lineItems: item.lineItems?.length ? item.lineItems.map(li => ({...li})) : [{ description: '', quantity: 1, unitPrice: 0, discount: 0, taxRate: 18 }]
    });
    setError(''); setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editItem) await api.patch(`/proposals/${editItem._id}`, formData);
      else await api.post('/proposals', formData);
      setShowModal(false); fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete proposal?')) return;
    try { await api.delete(`/proposals/${id}`); fetchItems(); } catch { alert('Delete failed.'); }
  };

  const handleLineItemChange = (index, field, value) => {
    const newItems = [...formData.lineItems];
    newItems[index][field] = value;
    setFormData({ ...formData, lineItems: newItems });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Proposals</h1>
          <p>Create and manage client proposals and estimates.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={18} /> Add Proposal</button>
      </div>

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        {loading ? <div className="page-loader">Loading...</div> : items.length === 0 ? (
          <div className="empty-state"><p>No proposals found.</p></div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Proposal #</th>
                  <th>Title</th>
                  <th>Client</th>
                  <th>Grand Total</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item._id}>
                    <td>{item.proposalNumber || '—'}</td>
                    <td>{item.title}</td>
                    <td>{item.client?.companyName || '—'}</td>
                    <td>₹{item.grandTotal?.toLocaleString('en-IN') || 0}</td>
                    <td>{statusBadge(item.status)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <button className="icon-btn" onClick={() => openEdit(item)}><Edit2 size={15} /></button>
                      <button className="icon-btn danger" onClick={() => handleDelete(item._id)}><Trash2 size={15} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal glass-panel" style={{ maxWidth: '850px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editItem ? 'Edit' : 'Create'} Proposal</h2>
              <button onClick={() => setShowModal(false)} className="icon-btn"><X size={20} /></button>
            </div>
            {error && <div className="alert-error" style={{ margin: '1rem' }}>{error}</div>}
            <form onSubmit={handleSubmit} className="modal-form">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Title</label>
                  <input className="input-field" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
                </div>
                <div className="input-group">
                  <label>Client</label>
                  <select className="input-field" value={formData.client} onChange={e => setFormData({...formData, client: e.target.value})} required>
                    <option value="">Select...</option>
                    {clients.map(c => <option key={c._id} value={c._id}>{c.companyName}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label>Status</label>
                  <select className="input-field" value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                    <option value="Draft">Draft</option><option value="Sent">Sent</option>
                    <option value="Viewed">Viewed</option><option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Valid Until</label>
                  <input type="date" className="input-field" value={formData.validUntil} onChange={e => setFormData({...formData, validUntil: e.target.value})} />
                </div>
              </div>

              <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>Line Items</h3>
              {formData.lineItems.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input className="input-field" style={{ flex: 2, minWidth: '200px' }} placeholder="Description" value={item.description} onChange={e => handleLineItemChange(idx, 'description', e.target.value)} required />
                  <input type="number" className="input-field" style={{ flex: 1, minWidth: '80px' }} placeholder="Qty" value={item.quantity} onChange={e => handleLineItemChange(idx, 'quantity', Number(e.target.value))} required />
                  <input type="number" className="input-field" style={{ flex: 1, minWidth: '80px' }} placeholder="Price (₹)" value={item.unitPrice} onChange={e => handleLineItemChange(idx, 'unitPrice', Number(e.target.value))} required />
                  <input type="number" className="input-field" style={{ flex: 1, minWidth: '80px' }} placeholder="Disc (%)" value={item.discount} onChange={e => handleLineItemChange(idx, 'discount', Number(e.target.value))} />
                  <input type="number" className="input-field" style={{ flex: 1, minWidth: '80px' }} placeholder="Tax (%)" value={item.taxRate} onChange={e => handleLineItemChange(idx, 'taxRate', Number(e.target.value))} />
                  <button type="button" className="icon-btn danger" onClick={() => setFormData({...formData, lineItems: formData.lineItems.filter((_, i) => i !== idx)})}>
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
              <button type="button" className="btn btn-secondary" onClick={() => setFormData({...formData, lineItems: [...formData.lineItems, { description: '', quantity: 1, unitPrice: 0, discount: 0, taxRate: 18 }]})}>
                <Plus size={16} /> Add Item
              </button>

              <div className="input-group" style={{ marginTop: '1.5rem' }}>
                <label>Notes / Terms</label>
                <textarea className="input-field" rows={3} value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editItem ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Proposals;
