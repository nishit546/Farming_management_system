
import { NextResponse } from 'next/server';
import { getRecords } from '@/lib/localStore';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import ExcelJS from 'exceljs';

export async function GET(req) {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== 'Admin') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const { searchParams } = new URL(req.url);
        const cropFilter = searchParams.get('crop');

        // Fetch all records
        let records = getRecords({});

        // Filter if crop param is present
        if (cropFilter) {
            records = records.filter(r => r.cropName && r.cropName.trim().toLowerCase() === cropFilter.trim().toLowerCase());
        }

        const workbook = new ExcelJS.Workbook();

        // Group records by crop
        const recordsByCrop = {};
        records.forEach(record => {
            const crop = record.cropName ? record.cropName.trim() : 'Unspecified';
            if (!recordsByCrop[crop]) {
                recordsByCrop[crop] = [];
            }
            recordsByCrop[crop].push(record);
        });

        // Create a sheet for each crop found
        const cropNames = Object.keys(recordsByCrop).sort();

        if (cropNames.length === 0) {
            const worksheet = workbook.addWorksheet('No Records');
            worksheet.addRow(['No records found']);
        } else {
            cropNames.forEach(cropName => {
                // Excel sheet names max 31 chars
                const sheetName = cropName.replace(/[:\/\\?*\[\]]/g, '_').substring(0, 31) || 'Sheet';
                const worksheet = workbook.addWorksheet(sheetName);

                worksheet.columns = [
                    { header: 'Date', key: 'date', width: 15 },
                    { header: 'Crop', key: 'crop', width: 15 },
                    { header: 'Field ID', key: 'fieldId', width: 15 },
                    { header: 'Stage', key: 'stage', width: 15 },
                    { header: 'Status', key: 'status', width: 15 },
                    { header: 'Employee', key: 'employee', width: 25 },
                    { header: 'Notes', key: 'notes', width: 40 },
                ];

                worksheet.getRow(1).font = { bold: true };

                recordsByCrop[cropName].forEach(r => {
                    worksheet.addRow({
                        date: r.plantingDate ? new Date(r.plantingDate).toLocaleDateString() : '',
                        crop: r.cropName,
                        fieldId: r.fieldId,
                        stage: r.growthStage,
                        status: r.status,
                        employee: r.employee?.name || 'Unknown',
                        notes: r.notes || ''
                    });
                });
            });
        }

        const buffer = await workbook.xlsx.writeBuffer();

        // Determine filename
        // If filtering by crop, use that crop name. Else generic.
        // Sanitize filename to strict alphanumeric + spaces/underscores
        let filename = 'farming_records.xlsx';
        if (cropFilter) {
            // Use the filter value itself for the filename, but cleaned
            const cleanName = cropFilter.replace(/[^a-zA-Z0-9 _-]/g, '').trim();
            if (cleanName) {
                filename = `${cleanName}.xlsx`;
            }
        }

        return new NextResponse(buffer, {
            status: 200,
            headers: {
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition': `attachment; filename="${filename}"`,
            },
        });
    } catch (error) {
        console.error("Export Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
