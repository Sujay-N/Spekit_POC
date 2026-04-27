import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
  const { userId, files } = await req.json()

  const baseUrl = 'https://apim.workato.com/spekit0/auth-vv1/filesync'
  const token = process.env.WORKATO_APIM_TOKEN!

  // Call filesync once per selected file
  const results = await Promise.all(
    files.map(async (file: { id: string; name: string }) => {
      const url = `${baseUrl}?userId=${userId}&fileId=${file.id}&fileName=${encodeURIComponent(file.name)}`
      const res = await fetch(url, {
        method: 'GET',
        headers: { 'api-token': token },
      })
      const data = await res.json()
      const processed = res.ok || data?.message === 'Processed event' || !!data?.done
      return { file, status: res.status, processed, data }
    })
  )

  const allSuccess = results.every((r) => r.processed)
  return NextResponse.json({ success: allSuccess, results })
}
