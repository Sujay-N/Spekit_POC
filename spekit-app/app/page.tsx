'use client'

import { useRouter } from 'next/navigation'

export default function LandingPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F0A1E] via-[#1E1040] to-[#2D1B69] flex flex-col">
      {/* Nav */}
      <nav className="px-8 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-violet-600 rounded-lg flex items-center justify-center shadow-lg shadow-violet-900/40">
            <span className="text-white font-bold text-xl leading-none">S</span>
          </div>
          <span className="text-xl font-bold text-white tracking-tight">Spekit</span>
        </div>
        <button
          onClick={() => router.push('/auth/signin')}
          className="text-sm text-violet-300 hover:text-white transition-colors"
        >
          Sign in
        </button>
      </nav>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 bg-violet-900/40 border border-violet-700/50 rounded-full px-4 py-1.5">
          <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
          <span className="text-violet-300 text-sm font-medium">Now with native integrations</span>
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-tight tracking-tight max-w-4xl">
          Sales Enablement,{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-300">
            Reimagined
          </span>
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-violet-200/70 max-w-2xl leading-relaxed">
          Connect your tools, automate your workflows, and empower every rep with the knowledge they
          need — right where they work.
        </p>

        {/* Sign-in Button */}
        <div className="mt-10">
          <button
            onClick={() => router.push('/auth/signin')}
            className="group flex items-center gap-3 bg-white hover:bg-gray-50 text-gray-800 font-semibold px-6 py-3.5 rounded-xl shadow-xl shadow-black/20 transition-all hover:shadow-2xl hover:-translate-y-0.5 active:translate-y-0"
          >
            {/* Google G logo */}
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign in with Google
          </button>
        </div>

        {/* Social proof */}
        <p className="mt-8 text-violet-400/60 text-sm">
          Trusted by 10,000+ sales teams worldwide
        </p>
      </main>

      {/* Feature pills */}
      <div className="pb-16 flex items-center justify-center gap-4 flex-wrap px-6">
        {['Google Drive', 'Salesforce', 'Slack', 'Gong', 'HubSpot'].map((tool) => (
          <div
            key={tool}
            className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
            <span className="text-white/60 text-sm">{tool}</span>
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 px-8 py-4 text-center">
        <p className="text-violet-400/40 text-xs">
          © {new Date().getFullYear()} Spekit, Inc. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
