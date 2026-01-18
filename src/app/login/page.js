'use client';

import { useState, Suspense } from 'react';
import { signIn, getSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import FaceCapture from '@/components/FaceCapture';

function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get('callbackUrl') || '/';
    const roleParam = searchParams.get('role') || 'Employee'; // Default to Employee

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [faceData, setFaceData] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [loginMethod, setLoginMethod] = useState('password'); // 'password' or 'face'
    const [step, setStep] = useState('credentials'); // 'credentials' or 'face' (only used for password flow if we kept 2-step there)

    // For password flow, we might still want 2-step verification if required, 
    // but the request implies "login with face" as an *alternative* to password.
    // So "Face Login" tab = Email + Face. "Password Login" tab = Email + Password.

    const handleCredentialsSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const res = await signIn('credentials', {
                redirect: false,
                email,
                password,
                loginMethod: 'password'
            });

            if (res?.error) {
                setError('Invalid email or password');
                setLoading(false);
            } else if (res?.ok) {
                const session = await getSession();
                const role = session?.user?.role;

                router.refresh();
                if (callbackUrl && callbackUrl !== '/') {
                    router.push(callbackUrl);
                } else {
                    router.push(role === 'Admin' ? '/admin' : '/employee');
                }
            } else {
                setError('Login failed. Please try again.');
                setLoading(false);
            }
        } catch (err) {
            console.error('Login error:', err);
            const message = err instanceof Error && err.message.includes('JSON')
                ? 'Connection error. Please check your internet and try again.'
                : 'An error occurred. Please try again.';
            setError(message);
            setLoading(false);
        }
    };

    const handleFaceLogin = async (data) => {
        // Data contains { image, descriptor }
        setFaceData(data.image); // For UI feedback
        setLoading(true);
        setError('');

        try {
            const res = await signIn('credentials', {
                redirect: false,
                email,
                faceData: data.image, // Pass image for legacy/logging if needed
                faceDescriptor: JSON.stringify(data.descriptor), // Pass descriptor for verification
                loginMethod: 'face'
            });

            if (res?.error) {
                setError('Face verification failed or user not found.');
                setLoading(false);
                setFaceData(''); // Clear face data to allow retrying
            } else if (res?.ok) {
                const session = await getSession();
                const role = session?.user?.role;

                router.refresh();
                if (callbackUrl && callbackUrl !== '/') {
                    router.push(callbackUrl);
                } else {
                    router.push(role === 'Admin' ? '/admin' : '/employee');
                }
            } else {
                setError('Face login failed. Please try again.');
                setLoading(false);
                setFaceData('');
            }
        } catch (err) {
            console.error('Face login error:', err);
            const message = err instanceof Error && err.message.includes('JSON')
                ? 'Connection error. Please check your internet and try again.'
                : 'An error occurred during face login.';
            setError(message);
            setLoading(false);
            setFaceData('');
        }
    };

    return (
        <div className="container" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="card" style={{ maxWidth: '400px', width: '100%' }}>
                <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
                    {roleParam} Login
                </h2>

                <div style={{ display: 'flex', marginBottom: '1.5rem', padding: '0.25rem', background: 'rgba(255,255,255,0.05)', borderRadius: 'var(--radius-md)' }}>
                    <button
                        type="button"
                        onClick={() => { setLoginMethod('password'); setError(''); }}
                        style={{
                            flex: 1,
                            padding: '0.5rem',
                            border: 'none',
                            background: loginMethod === 'password' ? 'var(--primary)' : 'transparent',
                            color: loginMethod === 'password' ? '#fff' : 'var(--text-muted)',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            transition: 'all 0.2s'
                        }}
                    >
                        Password
                    </button>
                    <button
                        type="button"
                        onClick={() => { setLoginMethod('face'); setError(''); }}
                        style={{
                            flex: 1,
                            padding: '0.5rem',
                            border: 'none',
                            background: loginMethod === 'face' ? 'var(--primary)' : 'transparent',
                            color: loginMethod === 'face' ? '#fff' : 'var(--text-muted)',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            transition: 'all 0.2s'
                        }}
                    >
                        Face ID
                    </button>
                </div>

                {error && (
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-error)', color: 'var(--status-error)', padding: '0.75rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem', fontSize: '0.875rem' }}>
                        {error}
                    </div>
                )}

                {loginMethod === 'password' ? (
                    <form onSubmit={handleCredentialsSubmit} autoComplete="off">
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Email Address</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-subtle)',
                                    background: 'rgba(255,255,255,0.05)',
                                    color: 'var(--text-main)',
                                    outline: 'none'
                                }}
                                autoComplete="off"
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Password</label>
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-subtle)',
                                    background: 'rgba(255,255,255,0.05)',
                                    color: 'var(--text-main)',
                                    outline: 'none'
                                }}
                                autoComplete="new-password"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            disabled={loading}
                        >
                            {loading ? 'Logging in...' : 'Login'}
                        </button>
                    </form>
                ) : (
                    <div>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>Email Address</label>
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-subtle)',
                                    background: 'rgba(255,255,255,0.05)',
                                    color: 'var(--text-main)',
                                    outline: 'none'
                                }}
                                autoComplete="off"
                            />
                        </div>

                        {!email ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
                                Please enter your email to enable Face ID
                            </div>
                        ) : (
                            <FaceCapture
                                onCapture={handleFaceLogin}
                                label="Verify your Face"
                                required={true}
                            />
                        )}

                        {loading && loginMethod === 'face' && faceData && (
                            <div style={{ textAlign: 'center', marginTop: '1rem', color: 'var(--text-muted)' }}>Verifying face...</div>
                        )}
                    </div>
                )}

                <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
                    <Link href="/" style={{ color: 'var(--text-muted)', textDecoration: 'none', marginRight: '1rem' }}>
                        &larr; Home
                    </Link>
                    <span style={{ color: 'var(--border-subtle)' }}>|</span>
                    <Link href="/signup" style={{ color: 'var(--primary)', textDecoration: 'none', marginLeft: '1rem' }}>
                        Create Account
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense fallback={<div className="container">Loading...</div>}>
            <LoginForm />
        </Suspense>
    );
}
