'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function FieldManagement() {
    const [fields, setFields] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newField, setNewField] = useState({ label: '', name: '', type: 'text', required: false });

    const fetchFields = () => {
        fetch('/api/fields')
            .then(res => res.json())
            .then(data => {
                if (data.success) setFields(data.data);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchFields();
    }, []);

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/fields', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newField,
                    name: newField.name || newField.label.toLowerCase().replace(/ /g, '_'), // Auto generate name if empty
                    order: fields.length + 1
                })
            });
            if (res.ok) {
                setNewField({ label: '', name: '', type: 'text', required: false });
                fetchFields();
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="container" style={{ padding: '1rem' }}>
            <header style={{ marginBottom: '2rem' }}>
                <Link href="/admin" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>&larr; Back to Dashboard</Link>
                <h2 style={{ marginTop: '0.5rem' }}>Form Field Manager</h2>
                <p style={{ color: 'var(--text-muted)' }}>Customize the data captured by field workers</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* List */}
                <div>
                    <h3 style={{ marginBottom: '1rem' }}>Active Fields</h3>
                    {loading ? <div>Loading...</div> : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {fields.map(field => (
                                <div key={field._id} className="card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between' }}>
                                    <div>
                                        <strong>{field.label}</strong>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{field.name} • {field.type}</div>
                                    </div>
                                    <div style={{ fontSize: '0.8rem' }}>
                                        {field.required ? 'Required' : 'Optional'}
                                    </div>
                                </div>
                            ))}
                            {fields.length === 0 && <p className="text-muted">No custom fields added yet.</p>}
                        </div>
                    )}
                </div>

                {/* Add Form */}
                <div className="card" style={{ height: 'fit-content' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Add New Field</h3>
                    <form onSubmit={handleAdd}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Field Label</label>
                            <input
                                type="text"
                                required
                                value={newField.label}
                                onChange={(e) => setNewField({ ...newField, label: e.target.value })}
                                style={{ width: '100%', padding: '0.5rem', background: '#333', border: '1px solid #555', color: 'white', borderRadius: '4px' }}
                            />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Type</label>
                            <select
                                value={newField.type}
                                onChange={(e) => setNewField({ ...newField, type: e.target.value })}
                                style={{ width: '100%', padding: '0.5rem', background: '#333', border: '1px solid #555', color: 'white', borderRadius: '4px' }}
                            >
                                <option value="text">Text</option>
                                <option value="number">Number</option>
                                <option value="date">Date</option>
                                <option value="select">Dropdown (Select)</option>
                            </select>
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label>
                                <input
                                    type="checkbox"
                                    checked={newField.required}
                                    onChange={(e) => setNewField({ ...newField, required: e.target.checked })}
                                    style={{ marginRight: '0.5rem' }}
                                />
                                Required Field
                            </label>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                            Add Field
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
