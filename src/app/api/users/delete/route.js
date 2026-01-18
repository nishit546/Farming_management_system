import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function POST(req) {
    try {
        const session = await getServerSession(authOptions);

        if (!session || session.user.role !== 'Admin') {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { targetUserId, adminPassword } = await req.json();

        if (!targetUserId || !adminPassword) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        await dbConnect();

        // 1. Verify Admin Password
        // We need to fetch the *current* admin's password hash from DB to compare
        // session.user.email gives us the admin's email
        const adminUser = await User.findOne({ email: session.user.email });

        if (!adminUser) {
            return NextResponse.json({ error: 'Admin user not found' }, { status: 404 });
        }

        const isPasswordValid = await bcrypt.compare(adminPassword, adminUser.password);

        if (!isPasswordValid) {
            return NextResponse.json({ error: 'Invalid admin password' }, { status: 403 });
        }

        // 2. Prevent deleting yourself
        if (targetUserId === adminUser._id.toString()) {
            return NextResponse.json({ error: 'You cannot delete your own account' }, { status: 400 });
        }

        // 3. Delete the target user
        const result = await User.findByIdAndDelete(targetUserId);

        if (!result) {
            return NextResponse.json({ error: 'Target user not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, message: 'User deleted successfully' });

    } catch (error) {
        console.error('Delete user error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
