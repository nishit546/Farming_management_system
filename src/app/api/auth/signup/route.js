
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function POST(req) {
    try {
        await dbConnect();

        let body;
        try {
            body = await req.json();
        } catch (parseError) {
            return NextResponse.json({ error: 'Invalid request data' }, { status: 400 });
        }

        const { name, email, password, role, faceData, faceDescriptor } = body;

        if (!name || !email || !password) {
            return NextResponse.json({ error: 'Name, email, and password are required' }, { status: 400 });
        }

        const safeRole = role && ['Admin', 'Employee'].includes(role) ? role : 'Employee';

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: safeRole,
            faceData: faceData || undefined, // Optional image
            faceDescriptor: faceDescriptor || undefined // Biometric data
        });

        return NextResponse.json({ success: true, message: 'Account created successfully' }, { status: 201 });
    } catch (error) {
        console.error('Signup error:', error);
        return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
    }
}
