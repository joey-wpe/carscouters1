const { google } = require('googleapis');
require('dotenv').config();

async function getSheetTabs() {
  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });

  const sheets = google.sheets({ version: 'v4', auth });
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;

  const metadata = await sheets.spreadsheets.get({
    spreadsheetId,
  });

  console.log('Sheet tabs found:');
  metadata.data.sheets.forEach(sheet => {
    console.log('  - ' + sheet.properties.title);
  });

  // Filter Issues tabs
  const issuesTabs = metadata.data.sheets
    .map(s => s.properties.title)
    .filter(name => name.startsWith('Issues-'));

  console.log('\nIssues tabs (' + issuesTabs.length + '):');
  issuesTabs.forEach(tab => console.log('  - ' + tab));
}

getSheetTabs().catch(console.error);
