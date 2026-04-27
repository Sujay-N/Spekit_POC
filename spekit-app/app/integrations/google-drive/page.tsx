'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

type ConnectionStatus = 'loading' | 'connected' | 'disconnected'
type DriveFile = Record<string, unknown>

// ─── Icons ────────────────────────────────────────────────────────────────────

const GoogleDriveIcon = () => (
  <svg viewBox="0 0 87.3 78" className="w-6 h-6">
    <path d="M6.6 66.85l3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8H0a15.92 15.92 0 0 0 2.1 7.9z" fill="#0066DA" />
    <path d="M43.65 25L29.9 1.2a9.8 9.8 0 0 0-3.3 3.3L2.1 45.5A15.92 15.92 0 0 0 0 53h27.5z" fill="#00AC47" />
    <path d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75L87.3 53a15.92 15.92 0 0 0-2.1-7.9H57.7L73.55 76.8z" fill="#EA4335" />
    <path d="M43.65 25L57.4 1.2C56.05.45 54.5 0 52.9 0H34.4c-1.6 0-3.15.45-4.5 1.2z" fill="#00832D" />
    <path d="M57.7 53H27.5L13.75 76.8c1.35.75 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684FC" />
    <path d="M73.4 26.5l-13.6-23.5a9.64 9.64 0 0 0-2.4-1.8L43.65 25 57.7 53h29.55a15.85 15.85 0 0 0-2.1-7.9z" fill="#FFBA00" />
  </svg>
)

const SpekitLogo = () => (
  <div className="w-5 h-5 bg-violet-600 rounded flex items-center justify-center">
    <span className="text-white font-bold text-xs leading-none">S</span>
  </div>
)

function fileIcon(mimeType: string): { emoji: string; bg: string; label: string } {
  if (mimeType.includes('folder'))                                           return { emoji: '📁', bg: 'bg-yellow-50',  label: 'Folder' }
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel'))       return { emoji: '📊', bg: 'bg-green-50',   label: 'Spreadsheet' }
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return { emoji: '📑', bg: 'bg-orange-50', label: 'Presentation' }
  if (mimeType.includes('document') || mimeType.includes('word'))           return { emoji: '📝', bg: 'bg-blue-50',    label: 'Document' }
  if (mimeType.includes('pdf'))                                              return { emoji: '📄', bg: 'bg-red-50',     label: 'PDF' }
  if (mimeType.includes('image'))                                            return { emoji: '🖼️', bg: 'bg-pink-50',    label: 'Image' }
  if (mimeType.includes('video'))                                            return { emoji: '🎬', bg: 'bg-purple-50',  label: 'Video' }
  if (mimeType.includes('audio'))                                            return { emoji: '🎵', bg: 'bg-indigo-50',  label: 'Audio' }
  return { emoji: '📄', bg: 'bg-gray-50', label: 'File' }
}

function formatSize(bytes: unknown): string {
  const n = Number(bytes)
  if (!bytes || isNaN(n)) return ''
  if (n >= 1073741824) return `${(n / 1073741824).toFixed(1)} GB`
  if (n >= 1048576)    return `${(n / 1048576).toFixed(1)} MB`
  if (n >= 1024)       return `${(n / 1024).toFixed(0)} KB`
  return `${n} B`
}

function formatDate(val: unknown): string {
  if (!val) return ''
  const d = new Date(String(val))
  if (isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// ─── File card ────────────────────────────────────────────────────────────────

function FileCard({
  file, index, selected, onToggle, synced,
}: {
  file: DriveFile; index: number; selected: boolean; onToggle: () => void; synced: boolean
}) {
  const name     = String(file.name ?? file.title ?? `File ${index + 1}`)
  const mimeType = String(file.mimeType ?? file.type ?? '')
  const modified = file.modifiedTime ?? file.modifiedDate
  const size     = file.size ?? file.fileSize
  const link     = String(file.webViewLink ?? file.alternateLink ?? '')
  const owner    = String((file.owners as { displayName?: string }[])?.[0]?.displayName ?? '')
  const { emoji, bg, label } = fileIcon(mimeType)

  return (
    <div
      onClick={onToggle}
      className={`relative group cursor-pointer rounded-xl border-2 p-4 flex flex-col gap-3 transition-all duration-150 ${
        synced
          ? 'border-green-400 bg-green-50/40 shadow-sm shadow-green-100'
          : selected
          ? 'border-violet-500 bg-violet-50/50 shadow-md shadow-violet-100'
          : 'border-gray-200 bg-white hover:border-violet-300 hover:shadow-sm'
      }`}
    >
      <div className={`absolute top-3 right-3 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
        synced   ? 'bg-green-500 border-green-500' :
        selected ? 'bg-violet-600 border-violet-600' :
                   'border-gray-300 bg-white group-hover:border-violet-400'
      }`}>
        {(selected || synced) && (
          <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>

      {synced && (
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-green-700 bg-green-100 border border-green-200 rounded-full px-2 py-0.5">
            ✓ Synced to Spekit
          </span>
        </div>
      )}

      <div className={`w-11 h-11 rounded-xl ${bg} flex items-center justify-center text-2xl shrink-0 ${synced ? 'mt-5' : ''}`}>
        {emoji}
      </div>

      <p className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2 pr-6" title={name}>{name}</p>

      <div className="flex flex-col gap-1">
        <span className="text-[11px] font-medium text-gray-400 capitalize bg-gray-100 rounded-full px-2 py-0.5 w-fit">{label}</span>
        {owner              && <p className="text-xs text-gray-400 truncate">👤 {owner}</p>}
        {formatDate(modified) && <p className="text-xs text-gray-400">🕒 {formatDate(modified)}</p>}
        {formatSize(size)   && <p className="text-xs text-gray-400">💾 {formatSize(size)}</p>}
      </div>

      {link && (
        <a
          href={link} target="_blank" rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="mt-auto inline-flex items-center justify-center gap-1.5 w-full text-xs font-semibold text-violet-600 bg-violet-50 hover:bg-violet-100 border border-violet-200 rounded-lg py-2 transition-colors"
        >
          Open in Drive
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      )}
    </div>
  )
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: ConnectionStatus }) {
  if (status === 'loading') return (
    <span className="inline-flex items-center gap-2 bg-gray-100 text-gray-500 text-sm font-medium px-3 py-1.5 rounded-full">
      <span className="w-2 h-2 rounded-full bg-gray-400 animate-pulse" />Setting up…
    </span>
  )
  if (status === 'connected') return (
    <span className="inline-flex items-center gap-2 bg-green-50 text-green-700 text-sm font-medium px-3 py-1.5 rounded-full border border-green-200">
      <span className="w-2 h-2 rounded-full bg-green-500" />Connected
    </span>
  )
  return (
    <span className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 text-sm font-medium px-3 py-1.5 rounded-full border border-amber-200">
      <span className="w-2 h-2 rounded-full bg-amber-500" />Not connected
    </span>
  )
}

// ─── Success toast ────────────────────────────────────────────────────────────

function SuccessToast({ count, onDismiss }: { count: number; onDismiss: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDismiss, 6000)
    return () => clearTimeout(t)
  }, [onDismiss])

  return (
    <div style={{ animation: 'slideUp 0.3s ease-out' }} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-max">
      <style>{`@keyframes slideUp { from { opacity:0; transform:translateX(-50%) translateY(16px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }`}</style>
      <div className="flex items-center gap-3 bg-gray-900 text-white px-5 py-4 rounded-2xl shadow-2xl border border-white/10">
        <div className="w-9 h-9 bg-violet-600 rounded-full flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-semibold leading-snug">
            {count === 1 ? '1 file' : `${count} files`} successfully synced to Spekit 🎉
          </p>
          <p className="text-xs text-gray-400 mt-0.5">Your content is now available in Spekit</p>
        </div>
        <button onClick={onDismiss} className="ml-3 text-gray-500 hover:text-white transition-colors shrink-0">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function GoogleDrivePage() {
  const router = useRouter()
  const { data: session, status: sessionStatus } = useSession()
  const userId    = (session?.user as { id?: string })?.id ?? ''
  const userName  = session?.user?.name ?? ''
  const userEmail = session?.user?.email ?? ''

  // Connection widget
  const [iframeSrc, setIframeSrc]       = useState<string>('')
  const [status, setStatus]             = useState<ConnectionStatus>('loading')
  const [iframeHeight, setIframeHeight] = useState(600)
  const [tokenError, setTokenError]     = useState<string>('')

  // Init state
  const [initPhase, setInitPhase]           = useState<string>('')   // label shown while loading
  const [initDone, setInitDone]             = useState(false)
  const [userConnectionId, setUserConnectionId] = useState<string | null>(null)
  // Refs for lookup metadata — not rendered, so no state needed
  const userRowIdRef    = useRef<number | null>(null)
  const userRowExistsRef = useRef(false)

  // File list
  const [files, setFiles]               = useState<DriveFile[] | null>(null)
  const [filesLoading, setFilesLoading] = useState(false)
  const [filesError, setFilesError]     = useState<string>('')
  const [selectedIds, setSelectedIds]   = useState<Set<string>>(new Set())
  const [syncedIds, setSyncedIds]       = useState<Set<string>>(new Set())
  const [spekitSyncing, setSpekitSyncing] = useState(false)
  const [showToast, setShowToast]       = useState(false)
  const [toastCount, setToastCount]     = useState(0)

  const iframeRef   = useRef<HTMLIFrameElement>(null)
  // Guard: prevents duplicate child-connection creation from React StrictMode double-invoke
  const initGuard   = useRef(false)

  // ─── Init: lookup → reuse or create one child connection, then load iframe ──

  useEffect(() => {
    if (sessionStatus === 'loading' || !userId) return
    if (initGuard.current) return
    initGuard.current = true

    async function init() {
      setStatus('loading')
      setInitDone(false)
      setInitPhase('Checking your account…')

      try {
        // Look up user in lookup table
        const lookupRes = await fetch('/api/workato-lookup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId }),
        })
        const lookup = await lookupRes.json()

        let connectionId: string
        let alreadyConnected = false

        if (lookup.found && lookup.connectionId) {
          // ── Returning user: reuse their existing connection ──────────────
          connectionId     = String(lookup.connectionId)
          alreadyConnected = true
          setUserConnectionId(connectionId)
          userRowIdRef.current     = lookup.rowId ?? null
          userRowExistsRef.current = true

        } else {
          // ── New user (or row without connection): create one child connection
          setInitPhase('Creating your connection…')

          const createRes  = await fetch('/api/workato-create-connection', { method: 'POST' })
          const createData = await createRes.json()
          if (!createData.connectionId) throw new Error('Failed to create connection')

          connectionId = String(createData.connectionId)
          setUserConnectionId(connectionId)

          // Persist to lookup table immediately so re-visits reuse this ID
          setInitPhase('Saving your account…')

          if (lookup.found && lookup.rowId) {
            await fetch('/api/workato-update-row', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ rowId: lookup.rowId, connectionId }),
            })
            userRowIdRef.current     = lookup.rowId
            userRowExistsRef.current = true
          } else {
            const syncRes  = await fetch('/api/workato-sync', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ userId, connectionId }),
            })
            const syncData = await syncRes.json()
            userRowIdRef.current     = syncData.row?.id ?? null
            userRowExistsRef.current = true
          }
        }

        // Fetch a signed JWT and render the iframe
        setInitPhase('Loading widget…')
        const tokenRes  = await fetch(`/api/workato-token?connectionId=${connectionId}`)
        const tokenData = await tokenRes.json()

        if (tokenData.url) {
          setIframeSrc(tokenData.url)
          // Returning users are already connected — enable Sync Files immediately.
          // New users stay 'disconnected' until the widget fires connectionStatusChange.
          setStatus(alreadyConnected ? 'connected' : 'disconnected')
        } else {
          setTokenError('Failed to generate connection token.')
          setStatus('disconnected')
        }

      } catch (err) {
        console.error('Init error', err)
        setTokenError('Unable to initialise the connection widget.')
        setStatus('disconnected')
      } finally {
        setInitDone(true)
        setInitPhase('')
      }
    }

    init()
  }, [userId, sessionStatus])

  // ─── PostMessage from Workato iframe ──────────────────────────────────────

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== 'https://app.workato.com') return
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
        if (data.type === 'heightChange') {
          setIframeHeight(data.payload?.height ?? 600)
          return
        }
        if (data.type === 'connectionStatusChange') {
          const connected: boolean = data.payload?.connected ?? false
          setStatus(connected ? 'connected' : 'disconnected')

          if (connected && data.payload?.id) {
            const authenticatedId = String(data.payload.id)
            setUserConnectionId((prev) => {
              if (authenticatedId === prev) return prev
              // New or changed connection — persist to lookup table
              if (userRowExistsRef.current && userRowIdRef.current) {
                fetch('/api/workato-update-row', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ rowId: userRowIdRef.current, connectionId: authenticatedId }),
                })
              } else {
                // First time this user connects — create the lookup row
                fetch('/api/workato-sync', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ userId, connectionId: authenticatedId }),
                }).then((r) => r.json()).then((d) => {
                  userRowIdRef.current    = d.row?.id ?? null
                  userRowExistsRef.current = true
                })
              }
              return authenticatedId
            })
          }
        }
      } catch { /* ignore */ }
    }
    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [userId])

  // ─── Sync files from Google Drive ─────────────────────────────────────────

  function handleSyncFiles() {
    setFilesLoading(true)
    setFilesError('')
    setFiles(null)
    setSelectedIds(new Set())
    setSyncedIds(new Set())

    fetch('/api/gdrive-files', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId }),
    })
      .then(async (r) => {
        const data = await r.json()
        if (!r.ok) {
          const msg = data.error?.message ?? data.message ?? 'Request failed'
          throw new Error(msg)
        }
        return data
      })
      .then((data) => {
        const list: DriveFile[] | null =
          Array.isArray(data)         ? data :
          Array.isArray(data.files)   ? data.files :
          Array.isArray(data.items)   ? data.items :
          Array.isArray(data.data)    ? data.data :
          Array.isArray(data.results) ? data.results : null
        if (list) setFiles(list)
        else throw new Error('Unexpected response from API.')
      })
      .catch((err: Error) => setFilesError(err.message || 'Failed to fetch files.'))
      .finally(() => setFilesLoading(false))
  }

  function toggleFile(id: string) {
    if (syncedIds.has(id)) return
    setSelectedIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function handleSyncToSpekit() {
    if (selectedIds.size === 0 || !files) return
    setSpekitSyncing(true)

    const selectedFiles = files
      .filter((f) => selectedIds.has(String(f.id ?? '')))
      .map((f) => ({ id: String(f.id ?? ''), name: String(f.name ?? '') }))

    try {
      const res = await fetch('/api/spekit-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, files: selectedFiles }),
      })
      const data = await res.json()

      if (data.success) {
        const justSynced = new Set(selectedIds)
        setSyncedIds((prev) => new Set([...Array.from(prev), ...Array.from(justSynced)]))
        setToastCount(justSynced.size)
        setShowToast(true)
        setSelectedIds(new Set())
      }
    } finally {
      setSpekitSyncing(false)
    }
  }

  const hasSelection = selectedIds.size > 0

  if (sessionStatus === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-lg leading-none">S</span>
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">Spekit</span>
          </div>
          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-1 text-sm text-gray-400">
              <button onClick={() => router.push('/integrations')} className="hover:text-gray-600 transition-colors px-2">
                Integrations
              </button>
              <span>/</span>
              <span className="text-gray-900 font-medium px-2">Google Drive</span>
            </nav>
            {userEmail && (
              <div className="hidden sm:flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1.5">
                <div className="w-5 h-5 rounded-full bg-violet-600 flex items-center justify-center shrink-0">
                  <span className="text-white text-[9px] font-bold leading-none">
                    {(userName || userEmail).charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="text-xs text-gray-600 font-medium max-w-[160px] truncate">{userEmail}</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        {/* Back */}
        <button
          onClick={() => router.push('/integrations')}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6 group transition-colors"
        >
          <svg className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Back to Integrations
        </button>

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white border border-gray-200 shadow-sm flex items-center justify-center">
              <GoogleDriveIcon />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Google Drive</h1>
              <p className="text-sm text-gray-500 mt-0.5">Storage &amp; File Management</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={status} />
            <div title={status !== 'connected' ? 'Connect your Google Drive first' : undefined}>
              <button
                onClick={handleSyncFiles}
                disabled={filesLoading || status !== 'connected'}
                className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed text-gray-700 text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm border border-gray-200"
              >
                {filesLoading ? (
                  <><span className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />Fetching…</>
                ) : (
                  <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>Sync Files</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Connection widget card */}
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-900">Connect your Google Drive</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {userConnectionId
                  ? `Connection ID: ${userConnectionId}`
                  : 'Authorize Spekit to access your Google Drive files securely.'}
              </p>
            </div>
            {/* Init progress indicator */}
            {!initDone && initPhase && (
              <span className="text-xs text-gray-400 flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 border-2 border-gray-300 border-t-violet-500 rounded-full animate-spin" />
                {initPhase}
              </span>
            )}
          </div>

          <div className="p-6">
            {tokenError ? (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  </svg>
                </div>
                <p className="text-gray-700 font-medium">{tokenError}</p>
                <button onClick={() => window.location.reload()} className="text-sm text-violet-600 hover:text-violet-800 underline underline-offset-2">Try again</button>
              </div>
            ) : !iframeSrc ? (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <div className="w-10 h-10 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
                <p className="text-sm text-gray-500">{initPhase || 'Initialising…'}</p>
              </div>
            ) : (
              <iframe
                ref={iframeRef}
                src={iframeSrc}
                style={{ height: `${iframeHeight}px` }}
                className="w-full border-0 rounded-lg"
                allow="*"
                title="Google Drive Connection"
              />
            )}
          </div>
        </div>

        {/* File list */}
        {(filesLoading || files !== null || filesError) && (
          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden mb-6">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-gray-900">Your Google Drive Files</h2>
                {files && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    {files.length} file{files.length !== 1 ? 's' : ''}
                    {selectedIds.size > 0 && <span className="text-violet-600 font-medium"> · {selectedIds.size} selected</span>}
                    {syncedIds.size > 0 && <span className="text-green-600 font-medium"> · {syncedIds.size} synced to Spekit</span>}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                {hasSelection && (
                  <button
                    onClick={handleSyncToSpekit}
                    disabled={spekitSyncing}
                    className="inline-flex items-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-all shadow-sm"
                  >
                    {spekitSyncing ? (
                      <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />Syncing…</>
                    ) : (
                      <><SpekitLogo />Sync to Spekit ({selectedIds.size})</>
                    )}
                  </button>
                )}
                {files && !filesLoading && (
                  <button onClick={handleSyncFiles} className="text-xs text-gray-400 hover:text-gray-700 flex items-center gap-1 font-medium px-2 py-2">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Refresh
                  </button>
                )}
              </div>
            </div>

            {showToast && (
              <div className="mx-6 mt-4 flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-green-800">
                    {toastCount === 1 ? '1 file' : `${toastCount} files`} successfully synced to Spekit 🎉
                  </p>
                  <p className="text-xs text-green-600 mt-0.5">Your content is now available in Spekit</p>
                </div>
                <button onClick={() => setShowToast(false)} className="text-green-400 hover:text-green-700 transition-colors">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}

            <div className="p-6">
              {filesLoading && (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <div className="w-12 h-12 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-700">Fetching your files…</p>
                    <p className="text-xs text-gray-400 mt-1">Connecting to Google Drive via Workato</p>
                  </div>
                </div>
              )}

              {filesError && !filesLoading && (
                <div className="flex flex-col items-center justify-center py-16 gap-4 text-center">
                  <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center text-3xl">⚠️</div>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{filesError}</p>
                    <p className="text-xs text-gray-400 mt-1">Check that the Workato recipe endpoint is published.</p>
                  </div>
                  <button onClick={handleSyncFiles} className="text-sm text-violet-600 hover:text-violet-800 underline underline-offset-2">Try again</button>
                </div>
              )}

              {files && files.length === 0 && !filesLoading && (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                  <span className="text-5xl">📂</span>
                  <p className="text-sm font-medium text-gray-600">No files found in your Google Drive.</p>
                </div>
              )}

              {files && files.length > 0 && !filesLoading && (
                <>
                  {!hasSelection && syncedIds.size < files.length && (
                    <p className="text-xs text-gray-400 mb-4">Click a file to select it, then sync to Spekit.</p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {files.map((file, i) => {
                      const id = String(file.id ?? i)
                      return (
                        <FileCard
                          key={id} file={file} index={i}
                          selected={selectedIds.has(id)}
                          synced={syncedIds.has(id)}
                          onToggle={() => toggleFile(id)}
                        />
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-2">
          Powered by <span className="font-medium text-gray-500">Workato Embedded</span> — credentials are encrypted and never stored by Spekit.
        </p>
      </main>

      {showToast && <SuccessToast count={toastCount} onDismiss={() => setShowToast(false)} />}
    </div>
  )
}
