import { NextResponse } from 'next/server'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

// This endpoint triggers a Google Sheets sync
// Can be called from Google Apps Script triggers
export async function POST(request: Request) {
  try {
    // Check authorization header
    const authHeader = request.headers.get('authorization')
    const expectedToken = process.env.SYNC_SECRET_TOKEN

    if (!expectedToken) {
      return NextResponse.json(
        { error: 'Sync token not configured on server' },
        { status: 500 }
      )
    }

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Missing or invalid authorization header' },
        { status: 401 }
      )
    }

    const providedToken = authHeader.substring(7) // Remove "Bearer " prefix

    if (providedToken !== expectedToken) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 403 }
      )
    }

    // Run the sync script
    console.log('Starting Google Sheets sync from API endpoint...')
    const { stdout, stderr } = await execAsync('node scripts/sync-from-sheets.js')

    console.log('Sync output:', stdout)
    if (stderr) console.error('Sync errors:', stderr)

    return NextResponse.json({
      success: true,
      message: 'Sync completed successfully',
      output: stdout,
    })
  } catch (error: any) {
    console.error('Sync failed:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        details: error.stderr || error.stdout,
      },
      { status: 500 }
    )
  }
}

// Optional: Allow GET for testing (remove in production)
export async function GET() {
  return NextResponse.json({
    message: 'Sync endpoint ready. Use POST with Bearer token to trigger sync.',
    example: 'curl -X POST https://carscouters.com/api/sync-sheets -H "Authorization: Bearer YOUR_TOKEN"',
  })
}
