import { NextRequest, NextResponse } from 'next/server'

const WORKSPACE_ID    = process.env.WORKATO_WORKSPACE_ID!
const LOOKUP_TABLE_ID = '4862687'

export async function POST(req: NextRequest) {
  const { userId } = await req.json()
  const apiToken   = process.env.WORKATO_API_TOKEN!

  // Column label "Spekit app ID" must be URL-encoded in bracket notation
  const url = `https://www.workato.com/api/managed_users/${WORKSPACE_ID}/lookup_tables/${LOOKUP_TABLE_ID}/lookup?by%5BSpekit+app+ID%5D=${encodeURIComponent(userId)}`

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
    },
  })

  if (response.status === 404) {
    return NextResponse.json({ found: false })
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    return NextResponse.json({ found: false, error }, { status: response.status })
  }

  const data = await response.json()
  return NextResponse.json({
    found:        true,
    rowId:        data.id ?? null,
    connectionId: data.data?.col2 ?? data.data?.['Connection ID'] ?? null,
  })
}
