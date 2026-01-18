
import Link from 'next/link';

export default function Home() {
  return (
    <main className="container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
      <div style={{ paddingBottom: '2rem' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>
          <span style={{ color: 'var(--primary)' }}>Farm</span>Wise
        </h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '600px' }}>
          Advanced management system for modern agricultural operations.
          Track crops, manage field teams, and analyze growth.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
        <Link href="/login?role=admin" className="btn btn-primary" style={{ minWidth: '160px' }}>
          Admin Login
        </Link>
        <Link href="/login?role=employee" className="btn btn-secondary" style={{ minWidth: '160px' }}>
          Employee Login
        </Link>
      </div>

      <div style={{ marginTop: '4rem', padding: '2rem', background: 'var(--bg-panel)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
        <h3 style={{ marginBottom: '1rem', color: 'var(--text-main)' }}>System Status</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '2rem', textAlign: 'left' }}>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Database</div>
            <div style={{ color: 'var(--status-success)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'currentColor' }}></span>
              Connected
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Sync Service</div>
            <div style={{ color: 'var(--status-pending)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'currentColor' }}></span>
              Ready
            </div>
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Version</div>
            <div style={{ color: 'var(--text-main)' }}>v1.0.0 Alpha</div>
          </div>
        </div>
      </div>
    </main>
  );
}
