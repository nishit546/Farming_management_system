
import { NextResponse } from 'next/server';
import { getRecords, addRecord } from '@/lib/localStore';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function POST(req) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            console.log('API Record POST: No Session');
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const data = await req.json();

        console.log('API Record POST: Payload received', data);

        // Basic validation
        if (!data.cropName || !data.plantingDate || !data.fieldId) {
            console.log('API Record POST: Missing fields', data);
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const record = addRecord({
            ...data,
            employee: session.user.id, // Link to logged-in user
            status: 'Pending',
        });

        console.log('API Record POST: Success', record._id);
        return NextResponse.json({ success: true, data: record }, { status: 201 });
    } catch (error) {
        console.error('API Record POST Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}


export async function GET(req) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const role = session.user.role;

        let query = {};
        if (role === 'Employee') {
            // Employees see only their records
            query.employee = session.user.id;
        }
        // Admins see all by default, or could filter

        // Optional filters
        const status = searchParams.get('status');
        if (status) query.status = status;

        const records = getRecords(query);

        return NextResponse.json({ success: true, data: records });
    } catch (error) {
        console.error('Get Records Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
