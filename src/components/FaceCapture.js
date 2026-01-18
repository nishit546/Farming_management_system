'use client';

import { useState, useRef, useEffect } from 'react';
import * as faceapi from 'face-api.js';

export default function FaceCapture({ onCapture, label = 'Capture Face', required = false }) {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [isCapturing, setIsCapturing] = useState(false);
    const [capturedImage, setCapturedImage] = useState(null);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [modelsLoaded, setModelsLoaded] = useState(false);
    const [faceDetectionState, setFaceDetectionState] = useState('Initializing...'); // Initializing, specific states

    // Load Face API Models
    useEffect(() => {
        const loadModels = async () => {
            try {
                setFaceDetectionState('Loading AI models...');
                // Load from a reliable CDN
                const MODEL_URL = 'https://justadudewhohacks.github.io/face-api.js/models';

                await Promise.all([
                    faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
                    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
                ]);

                setModelsLoaded(true);
                setFaceDetectionState('Ready');
            } catch (e) {
                console.error('Error loading face-api models:', e);
                setError('Failed to load face recognition models. Please check your internet connection.');
            }
        };
        loadModels();
    }, []);

    const startCamera = async () => {
        setIsLoading(true);
        setError('');

        try {
            if (!modelsLoaded) {
                setError('Please wait for face models to load.');
                setIsLoading(false);
                return;
            }

            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setError('Camera access is not supported in this browser.');
                setIsLoading(false);
                return;
            }

            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                }
            });

            setStream(mediaStream);
        } catch (err) {
            setIsLoading(false);
            console.error('Camera error:', err);
            setError('Unable to access camera. Please allow permission.');
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setIsCapturing(false);
        setIsLoading(false);
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    };

    const captureFace = async () => {
        if (!videoRef.current || !canvasRef.current || !modelsLoaded) {
            return;
        }

        const video = videoRef.current;

        // Ensure video is playing and has data
        if (video.paused || video.ended || !video.srcObject) {
            setError('Video stream not active');
            return;
        }

        setFaceDetectionState('Scanning...');

        try {
            // Detect face
            // Use TinyFaceDetector for speed on client devices
            const detection = await faceapi.detectSingleFace(
                video,
                new faceapi.TinyFaceDetectorOptions()
            )
                .withFaceLandmarks()
                .withFaceDescriptor();

            if (!detection) {
                setError('No face detected. Please position your face clearly in the frame.');
                setFaceDetectionState('No face detected');
                return;
            }

            // Draw to canvas for visual feedback/storage
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;

            // Mirror effect
            ctx.save();
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            ctx.restore();

            const imageData = canvas.toDataURL('image/jpeg', 0.8);

            // Success!
            setCapturedImage(imageData);
            setFaceDetectionState('Face Captured!');

            if (onCapture) {
                // Pass both the visual image AND the biometric descriptor (as array)
                onCapture({
                    image: imageData,
                    descriptor: Array.from(detection.descriptor) // Convert Float32Array to normal Array for JSON serialization
                });
            }

            stopCamera();
        } catch (e) {
            console.error('Detection error:', e);
            setError('Error during face detection: ' + e.message);
        }
    };

    const retake = () => {
        setCapturedImage(null);
        setFaceDetectionState('Ready');
        startCamera();
    };

    useEffect(() => {
        return () => stopCamera();
    }, []);

    useEffect(() => {
        if (stream && videoRef.current) {
            const video = videoRef.current;
            video.srcObject = stream;

            video.onloadedmetadata = () => {
                video.play()
                    .then(() => {
                        setIsCapturing(true);
                        setIsLoading(false);
                    })
                    .catch(e => {
                        console.error(e);
                        setError('Could not start video');
                        setIsLoading(false);
                    });
            };
        }
    }, [stream]);

    return (
        <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {label} {required && <span style={{ color: 'var(--status-error)' }}>*</span>}
            </label>

            {error && (
                <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--status-error)', color: 'var(--status-error)', padding: '0.5rem', borderRadius: 'var(--radius-md)', marginBottom: '0.5rem', fontSize: '0.75rem' }}>
                    {error}
                </div>
            )}

            {!modelsLoaded && !error && (
                <div style={{ padding: '0.5rem', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center' }}>
                    Loading Face Recognition Models...
                </div>
            )}

            {modelsLoaded && !capturedImage ? (
                <div>
                    {!stream ? (
                        <button
                            type="button"
                            onClick={startCamera}
                            className="btn btn-secondary"
                            style={{ width: '100%', marginBottom: '0.5rem' }}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Starting Camera...' : 'Start Camera'}
                        </button>
                    ) : (
                        <div style={{ position: 'relative', marginBottom: '0.5rem' }}>
                            {/* Video Container */}
                            <div style={{
                                position: 'relative',
                                width: '100%',
                                maxWidth: '500px',
                                minHeight: '300px',
                                borderRadius: 'var(--radius-md)',
                                background: '#000',
                                border: '2px solid var(--primary)',
                                overflow: 'hidden',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}>
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    style={{
                                        width: '100%',
                                        height: '100%',
                                        objectFit: 'cover',
                                        transform: 'scaleX(-1)',
                                        opacity: isCapturing ? 1 : 0,
                                        transition: 'opacity 0.3s ease'
                                    }}
                                />
                                {(!isCapturing || isLoading) && (
                                    <div style={{ position: 'absolute', color: 'var(--text-muted)' }}>Starting...</div>
                                )}
                            </div>

                            {/* Controls */}
                            {isCapturing && (
                                <div style={{ marginTop: '0.5rem' }}>
                                    <div style={{ textAlign: 'center', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--primary)' }}>
                                        {faceDetectionState}
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button type="button" onClick={captureFace} className="btn btn-primary" style={{ flex: 1 }}>
                                            Scan Face
                                        </button>
                                        <button type="button" onClick={stopCamera} className="btn btn-secondary" style={{ flex: 1 }}>
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ) : capturedImage ? (
                <div>
                    <img
                        src={capturedImage}
                        alt="Captured face"
                        style={{
                            width: '100%',
                            maxWidth: '200px',
                            borderRadius: 'var(--radius-md)',
                            marginBottom: '0.5rem',
                            border: '2px solid var(--primary)'
                        }}
                    />
                    <button
                        type="button"
                        onClick={retake}
                        className="btn btn-secondary"
                        style={{ width: '100%', fontSize: '0.875rem' }}
                    >
                        Retake Photo
                    </button>
                </div>
            ) : null}

            <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>
    );
}
