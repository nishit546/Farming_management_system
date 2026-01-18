'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';

export default function EmployeeDashboard() {
    const { data: session } = useSession();
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/records')
            .then((res) => res.json())
            .then((data) => {
                if (data.success) {
                    setRecords(data.data);
                }
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    return (
        <div className="container" style={{ padding: '1rem', paddingBottom: '5rem' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem' }}>My Field Records</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Welcome, {session?.user?.name}</p>
                </div>
                <button onClick={() => signOut({ callbackUrl: '/' })} className="btn btn-secondary" style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}>
                    Logout
                </button>
            </header>

            {loading ? (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading records...</div>
            ) : records.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '3rem', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-lg)' }}>
                    <p style={{ marginBottom: '1rem' }}>No records found.</p>
                    <Link href="/employee/add" className="btn btn-primary">
                        Start First Log
                    </Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {records.map((record) => (
                        <div key={record._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h4 style={{ marginBottom: '0.25rem' }}>{record.cropName}</h4>
                                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                    {new Date(record.plantingDate).toLocaleDateString()} • {record.fieldId}
                                </div>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                                <span style={{
                                    display: 'inline-block',
                                    padding: '0.25rem 0.75rem',
                                    borderRadius: '99px',
                                    fontSize: '0.75rem',
                                    fontWeight: '600',
                                    background: record.status === 'Approved' ? 'rgba(34, 197, 94, 0.2)' : record.status === 'Rejected' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                                    color: record.status === 'Approved' ? 'var(--status-success)' : record.status === 'Rejected' ? 'var(--status-error)' : 'var(--status-pending)'
                                }}>
                                    {record.status}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Link href="/employee/add"
                style={{
                    position: 'fixed',
                    bottom: '2rem',
                    right: '2rem',
                    background: 'var(--primary)',
                    color: '#000',
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    boxShadow: '0 4px 12px var(--primary-glow)',
                    border: 'none',
                    cursor: 'pointer',
                    textDecoration: 'none'
                }}
            >
                +
            </Link>
        </div>
    );
}
