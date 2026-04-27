import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { userId } = await req.json()

  const url = `${process.env.WORKATO_APIM_FILES_URL}?userId=${userId}`

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'api-token': process.env.WORKATO_APIM_TOKEN!,
    },
  })

  const data = await response.json()

  if (!response.ok) {
    return NextResponse.json({ error: data }, { status: response.status })
  }

  return NextResponse.json(data)
}
