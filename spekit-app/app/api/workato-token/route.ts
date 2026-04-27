import { NextRequest, NextResponse } from 'next/server'
import { sign } from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'

export async function GET(req: NextRequest) {
  const privateKey  = process.env.WORKATO_PRIVATE_KEY!
  const vendorId    = process.env.WORKATO_VENDOR_ID!
  const workspaceId = process.env.WORKATO_WORKSPACE_ID!

  const { searchParams } = new URL(req.url)
  const connectionId = searchParams.get('connectionId') ?? process.env.WORKATO_GOOGLE_DRIVE_CONNECTION_ID!

  const token = sign(
    {
      sub: `${vendorId}:${workspaceId}`,
      iat: Math.floor(Date.now() / 1000),
      jti: uuidv4(),
    },
    privateKey,
    { algorithm: 'RS256' }
  )

  const url = `https://app.workato.com/direct_link/embedded/connections/${connectionId}?workato_dl_token=${token}`

  return NextResponse.json({ url, token })
}
