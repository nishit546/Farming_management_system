'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import FaceCapture from '@/components/FaceCapture';

export default function SignupPage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Employee', // Default
        faceData: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await fetch('/api/auth/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            // Check if response has content before parsing JSON
            const text = await res.text();
            let data;

            try {
                data = text ? JSON.parse(text) : {};
            } catch (parseError) {
                console.error('JSON parse error:', parseError, 'Response text:', text);
                setError('Server returned invalid response. Please try again.');
                setLoading(false);
                return;
            }

            if (res.ok) {
                // Success
                router.push('/login?message=Account created! Please log in.');
            } else {
                setError(data.error || 'Registration failed');
                setLoading(false);
            }
        } catch (err) {
            console.error('Signup error:', err);
            const message = err instanceof Error ? err.message : 'An error occurred. Please try again.';
            setError(message.includes('JSON') ? 'Connection error. Please check your internet and try again.' : message);
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
                <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Create Account</h2>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-error)', color: 'var(--status-error)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} autoComplete="off">
                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Full Name</label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)', outline: 'none' }}
                        />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Email Address</label>
                        <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)', outline: 'none' }}
                            autoComplete="off"
                        />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Password</label>
                        <input
                            type="password"
                            required
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-main)', outline: 'none' }}
                            autoComplete="new-password"
                        />
                    </div>

                    <FaceCapture
                        onCapture={(data) => {
                            // Data is { image: string, descriptor: number[] }
                            setFormData({
                                ...formData,
                                faceData: data.image,
                                faceDescriptor: data.descriptor
                            });
                        }}
                        label="Face Recognition (optional)"
                        required={false}
                    />

                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Role</label>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <label style={{ flex: 1, cursor: 'pointer', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: formData.role === 'Employee' ? '1px solid var(--primary)' : '1px solid var(--border-subtle)', background: formData.role === 'Employee' ? 'rgba(74, 222, 128, 0.1)' : 'transparent', textAlign: 'center' }}>
                                <input
                                    type="radio"
                                    name="role"
                                    value="Employee"
                                    checked={formData.role === 'Employee'}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    style={{ display: 'none' }}
                                />
                                Employee
                            </label>
                            <label style={{ flex: 1, cursor: 'pointer', padding: '0.5rem', borderRadius: 'var(--radius-md)', border: formData.role === 'Admin' ? '1px solid var(--secondary)' : '1px solid var(--border-subtle)', background: formData.role === 'Admin' ? 'rgba(251, 191, 36, 0.1)' : 'transparent', textAlign: 'center' }}>
                                <input
                                    type="radio"
                                    name="role"
                                    value="Admin"
                                    checked={formData.role === 'Admin'}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    style={{ display: 'none' }}
                                />
                                Admin
                            </label>
                        </div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                            * Choose Admin to manage the farm, or Employee to log field data.
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Sign Up'}
                    </button>
                </form>

                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
                    <p style={{ color: 'var(--text-muted)' }}>Already have an account?</p>
                    <Link href="/login" style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                        Log in here
                    </Link>
                </div>
            </div>
        </div>
    );
}
