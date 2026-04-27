'use client'

import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'

interface Integration {
  id: string
  name: string
  description: string
  status: 'available' | 'coming-soon'
  href?: string
  icon: React.ReactNode
  category: string
}

const GoogleDriveIcon = () => (
  <svg viewBox="0 0 87.3 78" className="w-8 h-8">
    <path d="M6.6 66.85l3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8H0a15.92 15.92 0 0 0 2.1 7.9z" fill="#0066DA" />
    <path d="M43.65 25L29.9 1.2a9.8 9.8 0 0 0-3.3 3.3L2.1 45.5A15.92 15.92 0 0 0 0 53h27.5z" fill="#00AC47" />
    <path d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75L87.3 53a15.92 15.92 0 0 0-2.1-7.9H57.7L73.55 76.8z" fill="#EA4335" />
    <path d="M43.65 25L57.4 1.2C56.05.45 54.5 0 52.9 0H34.4c-1.6 0-3.15.45-4.5 1.2z" fill="#00832D" />
    <path d="M57.7 53H27.5L13.75 76.8c1.35.75 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684FC" />
    <path d="M73.4 26.5l-13.6-23.5a9.64 9.64 0 0 0-2.4-1.8L43.65 25 57.7 53h29.55a15.85 15.85 0 0 0-2.1-7.9z" fill="#FFBA00" />
  </svg>
)

const GongIcon = () => (
  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center">
    <span className="text-white font-bold text-sm">G</span>
  </div>
)

const ChorusIcon = () => (
  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-purple-700 flex items-center justify-center">
    <span className="text-white font-bold text-sm">C</span>
  </div>
)

const SalesforceIcon = () => (
  <svg viewBox="0 0 100 70" className="w-10 h-7">
    <path d="M41.6 9.6C44.8 6.2 49.2 4 54.1 4c6.6 0 12.4 3.7 15.5 9.1 2.7-1.2 5.7-1.9 8.8-1.9C90 11.2 99 20.3 99 31.5c0 11.3-9 20.5-20.6 20.5H22.1C11.6 52 3 43.4 3 32.8c0-9.7 6.9-17.8 16.1-19.6-.1-.8-.2-1.6-.2-2.5C18.9 4.8 24 0 30.2 0c5 0 9.3 3 11.4 7.3v2.3z" fill="#00A1E0" />
  </svg>
)

const SlackIcon = () => (
  <svg viewBox="0 0 54 54" className="w-8 h-8">
    <g>
      <path d="M19.712.133a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386h5.376V5.52A5.381 5.381 0 0 0 19.712.133m0 14.365H5.376A5.381 5.381 0 0 0 0 19.884a5.381 5.381 0 0 0 5.376 5.387h14.336a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386" fill="#36C5F0" />
      <path d="M53.76 19.884a5.381 5.381 0 0 0-5.376-5.386 5.381 5.381 0 0 0-5.376 5.386v5.387h5.376a5.381 5.381 0 0 0 5.376-5.387m-14.336 0V5.52A5.381 5.381 0 0 0 34.048.133a5.381 5.381 0 0 0-5.376 5.387v14.364a5.381 5.381 0 0 0 5.376 5.387 5.381 5.381 0 0 0 5.376-5.387" fill="#2EB67D" />
      <path d="M34.048 54a5.381 5.381 0 0 0 5.376-5.387 5.381 5.381 0 0 0-5.376-5.386h-5.376v5.386A5.381 5.381 0 0 0 34.048 54m0-14.365h14.336a5.381 5.381 0 0 0 5.376-5.386 5.381 5.381 0 0 0-5.376-5.387H34.048a5.381 5.381 0 0 0-5.376 5.387 5.381 5.381 0 0 0 5.376 5.386" fill="#ECB22E" />
      <path d="M0 34.249a5.381 5.381 0 0 0 5.376 5.386 5.381 5.381 0 0 0 5.376-5.386v-5.387H5.376A5.381 5.381 0 0 0 0 34.249m14.336 0v14.364A5.381 5.381 0 0 0 19.712 54a5.381 5.381 0 0 0 5.376-5.387V34.249a5.381 5.381 0 0 0-5.376-5.387 5.381 5.381 0 0 0-5.376 5.387" fill="#E01E5A" />
    </g>
  </svg>
)

const HubSpotIcon = () => (
  <svg viewBox="0 0 56 56" className="w-8 h-8">
    <path d="M36.7 20.3V13.8c1.7-.7 2.9-2.4 2.9-4.3 0-2.6-2.1-4.8-4.8-4.8s-4.8 2.1-4.8 4.8c0 1.9 1.2 3.6 2.9 4.3v6.5c-2.7.4-5.1 1.6-7 3.4L11.7 12c.1-.4.2-.8.2-1.2 0-2.6-2.1-4.7-4.7-4.7S2.5 8.2 2.5 10.8s2.1 4.7 4.7 4.7c.8 0 1.6-.2 2.3-.6l14 11.4c-1.5 2.1-2.4 4.7-2.4 7.4 0 3 1 5.8 2.8 7.9L19.5 46c-.3-.1-.7-.1-1-.1-2.5 0-4.5 2-4.5 4.5s2 4.5 4.5 4.5 4.5-2 4.5-4.5c0-.7-.2-1.4-.5-2l4.3-4.4c2.1 1.6 4.8 2.6 7.7 2.6 7 0 12.7-5.7 12.7-12.7-.1-6.4-4.7-11.7-11-12.6zm-1.8 20c-3.9 0-7-3.1-7-7s3.1-7 7-7 7 3.1 7 7-3.1 7-7 7z" fill="#FF7A59" />
  </svg>
)

const integrations: Integration[] = [
  {
    id: 'google-drive',
    name: 'Google Drive',
    description: 'Sync and manage files directly from your Drive — attach, share, and collaborate without leaving Spekit.',
    status: 'available',
    href: '/integrations/google-drive',
    icon: <GoogleDriveIcon />,
    category: 'Storage',
  },
  {
    id: 'gong',
    name: 'Gong',
    description: 'Surface revenue intelligence and call insights to help reps learn from every conversation.',
    status: 'coming-soon',
    icon: <GongIcon />,
    category: 'Revenue Intelligence',
  },
  {
    id: 'chorus',
    name: 'Chorus',
    description: 'Bring conversation intelligence into your enablement flow and coach reps at scale.',
    status: 'coming-soon',
    icon: <ChorusIcon />,
    category: 'Conversation Intelligence',
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Deliver contextual knowledge inside Salesforce so reps never leave their CRM to find answers.',
    status: 'coming-soon',
    icon: <SalesforceIcon />,
    category: 'CRM',
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Push Speks and updates to Slack channels so your team stays aligned in real time.',
    status: 'coming-soon',
    icon: <SlackIcon />,
    category: 'Communication',
  },
  {
    id: 'hubspot',
    name: 'HubSpot',
    description: 'Connect your marketing and CRM data to power smarter sales enablement content.',
    status: 'coming-soon',
    icon: <HubSpotIcon />,
    category: 'Marketing & CRM',
  },
]

function InitialsAvatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
  return (
    <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-semibold">
      {initials}
    </div>
  )
}

export default function IntegrationsPage() {
  const { data: session } = useSession()
  const router = useRouter()

  const userName = session?.user?.name ?? 'User'
  const userEmail = session?.user?.email ?? ''

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-lg leading-none">S</span>
            </div>
            <span className="text-xl font-bold text-gray-900 tracking-tight">Spekit</span>
          </div>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm text-gray-500">
            <span className="text-violet-700 font-medium border-b-2 border-violet-600 pb-px">Integrations</span>
            <span className="hover:text-gray-900 cursor-pointer transition-colors">Knowledge Base</span>
            <span className="hover:text-gray-900 cursor-pointer transition-colors">Analytics</span>
          </nav>

          {/* User menu */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-gray-900 leading-none">{userName}</p>
              <p className="text-xs text-gray-500 mt-0.5">{userEmail}</p>
            </div>
            <InitialsAvatar name={userName} />
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="text-xs text-gray-400 hover:text-gray-700 border border-gray-200 hover:border-gray-300 rounded-lg px-3 py-1.5 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Page content */}
      <main className="max-w-7xl mx-auto px-6 py-10">
        {/* Page title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Integration Library</h1>
          <p className="mt-2 text-gray-500 text-base">
            Connect your tools to automate workflows and surface knowledge where your team works.
          </p>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: 'Available', value: '1', color: 'text-green-600' },
            { label: 'Coming soon', value: '5', color: 'text-gray-500' },
            { label: 'Connected', value: '0', color: 'text-violet-600' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {integrations.map((integration) => (
            <div
              key={integration.id}
              className={`bg-white border rounded-2xl p-6 flex flex-col gap-4 transition-all ${
                integration.status === 'available'
                  ? 'border-violet-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 cursor-pointer ring-1 ring-violet-100'
                  : 'border-gray-200 opacity-70'
              }`}
              onClick={() => {
                if (integration.href) router.push(integration.href)
              }}
            >
              {/* Card header */}
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center">
                  {integration.icon}
                </div>
                {integration.status === 'available' ? (
                  <span className="inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-xs font-medium px-2.5 py-1 rounded-full border border-green-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    Available
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-500 text-xs font-medium px-2.5 py-1 rounded-full">
                    Coming soon
                  </span>
                )}
              </div>

              {/* Card body */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900 text-base">{integration.name}</h3>
                </div>
                <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-2">
                  {integration.category}
                </p>
                <p className="text-sm text-gray-500 leading-relaxed">{integration.description}</p>
              </div>

              {/* Card footer */}
              <div>
                {integration.status === 'available' ? (
                  <button
                    className="w-full bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium py-2 rounded-lg transition-colors"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (integration.href) router.push(integration.href)
                    }}
                  >
                    Connect
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full bg-gray-100 text-gray-400 text-sm font-medium py-2 rounded-lg cursor-not-allowed"
                  >
                    Notify me
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
