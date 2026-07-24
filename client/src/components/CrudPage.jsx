import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { Plus, Edit2, Trash2, X, ChevronLeft, ChevronRight, Search } from 'lucide-react';

const CrudPage = ({ title, subtitle, apiPath, columns, formFields, defaultValues = {}, readOnly = false }) => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [formData, setFormData] = useState(defaultValues);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [asyncOptions, setAsyncOptions] = useState({});

  const LIMIT = 20;

  useEffect(() => {
    const fieldsCopy = [...formFields];
    fieldsCopy.forEach(async (field) => {
      if (field.type === 'async-select' && field.apiPath) {
        try {
          const { data } = await api.get(field.apiPath, { params: { limit: 200 } });
          setAsyncOptions(prev => ({ ...prev, [field.key]: data.data || [] }));
        } catch (err) {
          console.error(`Failed to fetch async options for ${field.key}`, err);
        }
      }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(apiPath, { params: { page, limit: LIMIT, search: search || undefined } });
      setItems(data.data || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(`Fetch ${title} error:`, err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [apiPath, page, search, title]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const openCreate = () => {
    setEditItem(null);
    setFormData({ ...defaultValues });
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    const fd = {};
    formFields.forEach(f => {
      const val = item[f.key];
      if (f.type === 'async-select') {
        fd[f.key] = typeof val === 'object' && val !== null ? val._id : (val || '');
      } else if (f.type === 'date' && val) {
        fd[f.key] = new Date(val).toISOString().split('T')[0];
      } else {
        fd[f.key] = val ?? (f.type === 'number' ? 0 : '');
      }
    });
    setFormData(fd);
    setError('');
    setSuccess('');
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editItem) {
        await api.patch(`${apiPath}/${editItem._id}`, formData);
        setSuccess('Updated successfully.');
      } else {
        await api.post(apiPath, formData);
        setSuccess('Created successfully.');
      }
      setShowModal(false);
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed. Please check all required fields.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete this ${title.replace(/s$/, '').toLowerCase()}?`)) return;
    try {
      await api.delete(`${apiPath}/${id}`);
      setSuccess('Deleted successfully.');
      fetchItems();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const renderCellValue = (item, col) => {
    const val = item[col.key];
    if (col.render) return col.render(val, item);
    if (val === null || val === undefined || val === '') return '—';
    if (typeof val === 'object') {
      if (val.firstName) return `${val.firstName} ${val.lastName}`;
      if (val.companyName) return val.companyName;
      if (val.title) return val.title;
      if (val.name) return val.name;
      return JSON.stringify(val);
    }
    return String(val);
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {!readOnly && (
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={18} /> Add {title.replace(/s$/, '')}
          </button>
        )}
      </div>

      {success && <div className="alert-success" style={{ marginBottom: '1rem' }}>{success}</div>}

      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <div className="table-toolbar">
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.75rem', color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder={`Search ${title.toLowerCase()}...`}
              className="input-field"
              style={{ maxWidth: '300px', marginBottom: 0, paddingLeft: '2.25rem' }}
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          {total > 0 && (
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {total} {title.toLowerCase()} total
            </span>
          )}
        </div>

        {loading ? (
          <div className="page-loader">Loading {title.toLowerCase()}...</div>
        ) : items.length === 0 ? (
          <div className="empty-state">
            <p>{search ? `No results for "${search}".` : `No ${title.toLowerCase()} found.${!readOnly ? ' Click "Add" to create one.' : ''}`}</p>
          </div>
        ) : (
          <>
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th key={col.key}>{col.label}</th>
                    ))}
                    {!readOnly && <th style={{ textAlign: 'right' }}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id}>
                      {columns.map((col) => (
                        <td key={col.key}>{renderCellValue(item, col)}</td>
                      ))}
                      {!readOnly && (
                        <td style={{ textAlign: 'right' }}>
                          <button className="icon-btn" title="Edit" onClick={() => openEdit(item)}>
                            <Edit2 size={15} />
                          </button>
                          <button className="icon-btn danger" title="Delete" onClick={() => handleDelete(item._id)}>
                            <Trash2 size={15} />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="pagination">
              <button className="btn btn-secondary" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                <ChevronLeft size={16} /> Prev
              </button>
              <span className="page-indicator">Page {page}{totalPages > 0 ? ` of ${totalPages}` : ''}</span>
              <button className="btn btn-secondary" onClick={() => setPage(p => p + 1)} disabled={items.length < LIMIT}>
                Next <ChevronRight size={16} />
              </button>
            </div>
          </>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal glass-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editItem ? 'Edit' : 'Add'} {title.replace(/s$/, '')}</h2>
              <button onClick={() => setShowModal(false)} className="icon-btn"><X size={20} /></button>
            </div>
            {error && <div className="alert-error" style={{ margin: '0 1.5rem 1rem' }}>{error}</div>}
            <form onSubmit={handleSubmit} className="modal-form">
              {formFields.map((field) => (
                <div className="input-group" key={field.key}>
                  <label>{field.label}{field.required && <span style={{ color: '#ef4444', marginLeft: '0.2rem' }}>*</span>}</label>
                  {field.type === 'async-select' ? (
                    <select
                      className="input-field"
                      value={formData[field.key] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      required={field.required}
                    >
                      <option value="">Select...</option>
                      {(asyncOptions[field.key] || []).map((opt) => (
                        <option key={opt[field.valueKey || '_id']} value={opt[field.valueKey || '_id']}>
                          {typeof field.labelKey === 'function' ? field.labelKey(opt) : opt[field.labelKey || 'name']}
                        </option>
                      ))}
                    </select>
                  ) : field.type === 'select' ? (
                    <select
                      className="input-field"
                      value={formData[field.key] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      required={field.required}
                    >
                      <option value="">Select...</option>
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : field.type === 'textarea' ? (
                    <textarea
                      className="input-field"
                      rows={3}
                      value={formData[field.key] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      required={field.required}
                      placeholder={field.placeholder || ''}
                    />
                  ) : (
                    <input
                      type={field.type || 'text'}
                      className="input-field"
                      value={formData[field.key] ?? ''}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      required={field.required}
                      placeholder={field.placeholder || ''}
                    />
                  )}
                </div>
              ))}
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

export default CrudPage;
