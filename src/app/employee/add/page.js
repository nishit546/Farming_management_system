'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AddRecordPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [fields, setFields] = useState([]);

    // Base State
    const [formData, setFormData] = useState({
        cropName: '',
        plantingDate: new Date().toISOString().split('T')[0],
        fieldId: '',
        growthStage: 'Seeding',
        notes: '',
    });
    const [image, setImage] = useState(null);
    const [imageBase64, setImageBase64] = useState('');

    // Fetch dynamic fields - In MVP, we might Mock this or actually fetch if implemented
    useEffect(() => {
        fetch('/api/fields')
            .then(res => res.json())
            .then(data => {
                if (data.success) setFields(data.data);
            });
    }, []);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImageBase64(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const payload = {
            ...formData,
            imageUrl: imageBase64,
            // dynamicData would go here if we were capturing it
        };

        try {
            const res = await fetch('/api/records', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                router.push('/employee');
                router.refresh();
            } else {
                alert('Failed to submit record');
                setLoading(false);
            }
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '600px', padding: '1rem' }}>
            <header style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <Link href="/employee" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>&larr; Back</Link>
                <h2>New Log Entry</h2>
            </header>

            <form onSubmit={handleSubmit} className="card">
                {/* Core Fields */}
                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Crop Name</label>
                    <input
                        type="text"
                        required
                        className="input-field"
                        value={formData.cropName}
                        onChange={(e) => setFormData({ ...formData, cropName: e.target.value })}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: 'white' }}
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Field ID</label>
                        <input
                            type="text"
                            required
                            value={formData.fieldId}
                            onChange={(e) => setFormData({ ...formData, fieldId: e.target.value })}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: 'white' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Date</label>
                        <input
                            type="date"
                            required
                            value={formData.plantingDate}
                            onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
                            style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: 'white' }}
                        />
                    </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Growth Stage</label>
                    <select
                        value={formData.growthStage}
                        onChange={(e) => setFormData({ ...formData, growthStage: e.target.value })}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', background: '#1c1f1d', border: '1px solid var(--border-subtle)', color: 'white' }}
                    >
                        <option>Seeding</option>
                        <option>Vegetative</option>
                        <option>Flowering</option>
                        <option>Harvest Ready</option>
                    </select>
                </div>

                {/* Dynamic Fields */}
                {fields.map(field => (
                    <div key={field.name} style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>{field.label}</label>
                        {/* Render input based on field.type if dynamic implementation needed */}
                        <div style={{ padding: '0.5rem', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'gray' }}>
                            Dynamic field: {field.name} ({field.type})
                        </div>
                    </div>
                ))}

                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Photo Evidence</label>
                    <div style={{ border: '2px dashed var(--border-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={handleImageChange}
                            id="file-upload"
                            style={{ display: 'none' }}
                        />
                        <label htmlFor="file-upload" className="btn btn-secondary" style={{ marginBottom: '0.5rem' }}>
                            {image ? 'Change Photo' : 'Capture / Upload Photo'}
                        </label>
                        {image && (
                            <div style={{ marginTop: '1rem' }}>
                                <p style={{ fontSize: '0.875rem' }}>Selected: {image.name}</p>
                                {imageBase64 && <img src={imageBase64} alt="Preview" style={{ maxWidth: '100%', borderRadius: 'var(--radius-sm)', marginTop: '0.5rem', maxHeight: '200px', objectFit: 'cover' }} />}
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Notes</label>
                    <textarea
                        rows="3"
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border-subtle)', color: 'white' }}
                    />
                </div>

                <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
                    {loading ? 'Submitting...' : 'Submit Log'}
                </button>
            </form>
        </div>
    );
}
