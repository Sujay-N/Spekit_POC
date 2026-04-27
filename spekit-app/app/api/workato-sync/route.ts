import { NextRequest, NextResponse } from 'next/server'

const WORKSPACE_ID = process.env.WORKATO_WORKSPACE_ID!
const LOOKUP_TABLE_ID = '4862687'

export async function POST(req: NextRequest) {
  const { userId, connectionId } = await req.json()

  const apiToken = process.env.WORKATO_API_TOKEN
  if (!apiToken || apiToken === 'YOUR_API_TOKEN_HERE') {
    return NextResponse.json({ error: 'WORKATO_API_TOKEN not configured' }, { status: 500 })
  }

  const response = await fetch(
    `https://www.workato.com/api/managed_users/${WORKSPACE_ID}/lookup_tables/${LOOKUP_TABLE_ID}/rows`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        data: {
          'Spekit app ID': String(userId),
          'Connection ID': String(connectionId),
        },
      }),
    }
  )

  const result = await response.json()

  if (!response.ok) {
    return NextResponse.json({ error: result }, { status: response.status })
  }

  return NextResponse.json({ success: true, row: result })
}
