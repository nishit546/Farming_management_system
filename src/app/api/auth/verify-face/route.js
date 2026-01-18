import { NextResponse } from 'next/server';
import { getUserByEmail } from '@/lib/localStore';
import { compareFacesServer } from '@/lib/faceComparisonServer';

export const runtime = 'nodejs'; // Use Node.js runtime for Buffer support

export async function POST(req) {
    try {
        const { email, faceData } = await req.json();

        if (!email || !faceData) {
            return NextResponse.json({ error: 'Email and face data are required' }, { status: 400 });
        }

        const user = getUserByEmail(email);
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        if (!user.faceData) {
            return NextResponse.json({ error: 'Face data not registered for this user' }, { status: 400 });
        }

        // Compare faces using server-side comparison
        // Note: In a production environment, you would use a proper face recognition library
        // like face-api.js, TensorFlow.js, or OpenCV
        const isMatch = await compareFacesServer(user.faceData, faceData);

        if (isMatch) {
            return NextResponse.json({ success: true, message: 'Face verified' });
        } else {
            return NextResponse.json({ error: 'Face verification failed. Please ensure you are in good lighting and facing the camera directly.' }, { status: 401 });
        }
    } catch (error) {
        console.error('Face verification error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
