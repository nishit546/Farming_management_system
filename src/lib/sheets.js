
import { google } from 'googleapis';

/**
 * Sync logic stub.
 * To implement:
 * 1. Place 'service-account.json' in root.
 * 2. Share your Google Sheet with the client email.
 * 3. Set SHEET_ID in .env.local
 */

export async function appendToSheet(record) {
    try {
        // const auth = new google.auth.GoogleAuth({
        //   keyFile: 'service-account.json',
        //   scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        // });
        // const sheets = google.sheets({ version: 'v4', auth });
        // await sheets.spreadsheets.values.append({ ... });

        console.log('[GoogleSheets] Syncing record:', record._id);
        return true;
    } catch (error) {
        console.error('[GoogleSheets] Sync failed', error);
        return false;
    }
}
