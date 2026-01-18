'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';

export default function AdminDashboard() {
    const { data: session } = useSession();
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchRecords = () => {
        fetch('/api/records?role=Admin') // Our API handles role check via session
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setRecords(data.data);
                }
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchRecords();
    }, []);

    const [updatingId, setUpdatingId] = useState(null);
    const [updateError, setUpdateError] = useState('');

    const handleStatusUpdate = async (id, status) => {
        setUpdatingId(id);
        setUpdateError('');
        try {
            const res = await fetch(`/api/records/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            const data = await res.json();
            if (res.ok) {
                fetchRecords(); // Refresh
            } else {
                setUpdateError(data.error || 'Failed to update status');
                setTimeout(() => setUpdateError(''), 3000);
            }
        } catch (err) {
            setUpdateError('Network error. Please try again.');
            setTimeout(() => setUpdateError(''), 3000);
        } finally {
            setUpdatingId(null);
        }
    };

    const pendingCount = records.filter(r => r.status === 'Pending').length;
    const approvedCount = records.filter(r => r.status === 'Approved').length;

    return (
        <div className="container" style={{ padding: '1rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem' }}>Farm Command Center</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Overview for {session?.user?.name}</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <a href="/api/export" target="_blank" className="btn btn-primary" style={{ fontSize: '0.875rem' }}>
                        Export Excel
                    </a>
                    <Link href="/admin/users" className="btn btn-secondary" style={{ fontSize: '0.875rem' }}>
                        Manage Team
                    </Link>
                    <Link href="/admin/fields" className="btn btn-secondary" style={{ fontSize: '0.875rem' }}>
                        Manage Fields
                    </Link>
                    <button onClick={() => signOut({ callbackUrl: '/' })} className="btn btn-secondary" style={{ fontSize: '0.875rem' }}>
                        Logout
                    </button>
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div className="card">
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Pending Action</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--status-pending)' }}>{pendingCount}</div>
                </div>
                <div className="card">
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Active</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--status-success)' }}>{approvedCount}</div>
                </div>
                <div className="card">
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Submissions</div>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{records.length}</div>
                </div>
            </div>

            <h3 style={{ marginBottom: '1rem' }}>Latest Submissions</h3>

            {updateError && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-error)', color: 'var(--status-error)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                    {updateError}
                </div>
            )}

            {loading ? (
                <div>Loading...</div>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {records.map(record => (
                        <div key={record._id} className="card" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                            {/* Image Thumbnail */}
                            <div style={{ width: '80px', height: '80px', background: '#333', borderRadius: 'var(--radius-md)', overflow: 'hidden', flexShrink: 0 }}>
                                {record.imageUrl ? (
                                    <img src={record.imageUrl} alt="Evidence" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: '1.5rem' }}>📷</div>
                                )}
                            </div>

                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <h4 style={{ marginBottom: '0.25rem' }}>{record.cropName}</h4>
                                    <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem', borderRadius: '4px', background: 'rgba(255,255,255,0.1)' }}>
                                        {record.status}
                                    </span>
                                </div>
                                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                    By: {record.employee?.name || record.employee} • {new Date(record.plantingDate).toLocaleDateString()}
                                </p>
                                <p style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>Field: {record.fieldId} • Stage: {record.growthStage}</p>
                                {record.notes && <p style={{ fontSize: '0.875rem', fontStyle: 'italic', marginTop: '0.5rem', color: '#aaa' }}>"{record.notes}"</p>}
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minWidth: '120px' }}>
                                {record.status === 'Pending' && (
                                    <>
                                        <button
                                            onClick={() => handleStatusUpdate(record._id, 'Approved')}
                                            className="btn btn-primary"
                                            style={{ padding: '0.5rem', fontSize: '0.875rem' }}
                                            disabled={updatingId === record._id}
                                        >
                                            {updatingId === record._id ? 'Updating...' : 'Approve'}
                                        </button>
                                        <button
                                            onClick={() => handleStatusUpdate(record._id, 'Rejected')}
                                            className="btn btn-secondary"
                                            style={{ padding: '0.5rem', fontSize: '0.875rem', color: 'var(--status-error)', borderColor: 'var(--status-error)' }}
                                            disabled={updatingId === record._id}
                                        >
                                            {updatingId === record._id ? 'Updating...' : 'Reject'}
                                        </button>
                                    </>
                                )}
                                {record.status === 'Approved' && (
                                    <button
                                        onClick={() => window.open(`/api/export?crop=${encodeURIComponent(record.cropName)}`, '_blank')}
                                        className="btn btn-primary"
                                        style={{ padding: '0.5rem', fontSize: '0.875rem', background: 'var(--status-success)', borderColor: 'var(--status-success)' }}
                                    >
                                        Export
                                    </button>
                                )}
                                {record.status !== 'Pending' && (
                                    <button
                                        onClick={() => handleStatusUpdate(record._id, 'Pending')}
                                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.8rem' }}
                                        disabled={updatingId === record._id}
                                    >
                                        {updatingId === record._id ? 'Updating...' : 'Re-open'}
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
