'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Employee' });

    const fetchUsers = () => {
        fetch('/api/users')
            .then(res => res.json())
            .then(data => {
                if (data.success) setUsers(data.data);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (res.ok) {
                setFormData({ name: '', email: '', password: '', role: 'Employee' });
                fetchUsers();
                alert('User created successfully');
            } else {
                alert(data.error);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [targetUser, setTargetUser] = useState(null);
    const [adminPassword, setAdminPassword] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    const openDeleteModal = (user) => {
        setTargetUser(user);
        setAdminPassword('');
        setDeleteModalOpen(true);
    };

    const handleDelete = async (e) => {
        e.preventDefault();
        setActionLoading(true);
        try {
            const res = await fetch('/api/users/delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    targetUserId: targetUser._id,
                    adminPassword: adminPassword
                })
            });
            const result = await res.json();

            if (res.ok) {
                setDeleteModalOpen(false);
                setAdminPassword('');
                setTargetUser(null);
                fetchUsers();
                alert('User deleted: ' + result.message);
            } else {
                alert(result.error);
            }
        } catch (error) {
            console.error(error);
            alert('Failed to delete user');
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="container" style={{ padding: '1rem', position: 'relative' }}>
            <header style={{ marginBottom: '2rem' }}>
                <Link href="/admin" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>&larr; Back to Dashboard</Link>
                <h2 style={{ marginTop: '0.5rem' }}>Team Management</h2>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div>
                    <h3 style={{ marginBottom: '1rem' }}>Staff Directory</h3>
                    {loading ? <div>Loading...</div> : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {users.map(user => (
                                <div key={user._id} className="card" style={{ padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'black', fontWeight: 'bold' }}>
                                            {user.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 'bold' }}>{user.name}</div>
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{user.email}</div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem', borderRadius: '4px', background: user.role === 'Admin' ? 'var(--secondary)' : 'rgba(255,255,255,0.1)', color: user.role === 'Admin' ? '#000' : 'white' }}>
                                            {user.role}
                                        </div>
                                        <button
                                            onClick={() => openDeleteModal(user)}
                                            style={{ color: 'var(--status-error)', border: '1px solid var(--status-error)', background: 'transparent', borderRadius: '4px', padding: '0.25rem 0.5rem', cursor: 'pointer', fontSize: '0.75rem' }}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="card" style={{ height: 'fit-content' }}>
                    <h3 style={{ marginBottom: '1rem' }}>Register New User</h3>
                    <form onSubmit={handleCreate}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Full Name</label>
                            <input type="text" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="input-field" style={{ width: '100%', padding: '0.5rem', background: '#333', border: '1px solid #555', color: 'white', borderRadius: '4px' }} />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Email</label>
                            <input type="email" required value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} style={{ width: '100%', padding: '0.5rem', background: '#333', border: '1px solid #555', color: 'white', borderRadius: '4px' }} />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Password</label>
                            <input type="password" required value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} style={{ width: '100%', padding: '0.5rem', background: '#333', border: '1px solid #555', color: 'white', borderRadius: '4px' }} />
                        </div>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Role</label>
                            <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} style={{ width: '100%', padding: '0.5rem', background: '#333', border: '1px solid #555', color: 'white', borderRadius: '4px' }}>
                                <option value="Employee">Employee</option>
                                <option value="Admin">Admin</option>
                            </select>
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Create Account</button>
                    </form>
                </div>
            </div>

            {/* Password Confirmation Modal */}
            {deleteModalOpen && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
                        <h3 style={{ marginBottom: '1rem', color: 'var(--status-error)' }}>Confirm Deletion</h3>
                        <p style={{ marginBottom: '1rem' }}>
                            Are you sure you want to delete <strong>{targetUser?.name}</strong>?
                            This action cannot be undone.
                        </p>

                        <form onSubmit={handleDelete}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Enter Your Admin Password</label>
                                <input
                                    type="password"
                                    required
                                    value={adminPassword}
                                    onChange={(e) => setAdminPassword(e.target.value)}
                                    placeholder="Confirm with password"
                                    style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.05)', color: 'white' }}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setDeleteModalOpen(false)}
                                    className="btn btn-secondary"
                                    style={{ flex: 1 }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="btn btn-primary"
                                    style={{ flex: 1, background: 'var(--status-error)', borderColor: 'var(--status-error)' }}
                                >
                                    {actionLoading ? 'Deleting...' : 'Delete User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
