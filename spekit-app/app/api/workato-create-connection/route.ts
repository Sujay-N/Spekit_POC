import { NextResponse } from 'next/server'

const WORKSPACE_ID      = process.env.WORKATO_WORKSPACE_ID!
const SHELL_CONNECTION_ID = process.env.WORKATO_GOOGLE_DRIVE_CONNECTION_ID!

export async function POST() {
  const apiToken = process.env.WORKATO_API_TOKEN!

  const response = await fetch(
    `https://www.workato.com/api/managed_users/${WORKSPACE_ID}/connections`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        provider: 'google_drive',
        parent_id: Number(SHELL_CONNECTION_ID),
        shell_connection: true,
      }),
    }
  )

  const result = await response.json()

  if (!response.ok) {
    return NextResponse.json({ error: result }, { status: response.status })
  }

  return NextResponse.json({ connectionId: result.id })
}
