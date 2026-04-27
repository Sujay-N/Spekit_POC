'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'

const USERS = [
  { email: 'sujay.nagaraj@workato.com', name: 'Sujay Nagaraj', initials: 'SN', color: 'bg-violet-600' },
  { email: 'sujayn18@gmail.com',         name: 'Sujay N',        initials: 'SN', color: 'bg-blue-600'   },
  { email: 'sujay@demo.com',             name: 'Sujay Demo',     initials: 'SD', color: 'bg-emerald-600' },
]

export default function SignIn() {
  const [loadingEmail, setLoadingEmail] = useState<string | null>(null)
  const [customEmail, setCustomEmail]   = useState('')
  const [emailError, setEmailError]     = useState('')

  function handleSignIn(email: string) {
    setLoadingEmail(email)
    signIn('credentials', { email, callbackUrl: '/integrations' })
  }

  function handleCustomSignIn(e: React.FormEvent) {
    e.preventDefault()
    const email = customEmail.trim()
    if (!email.includes('@') || !email.includes('.')) {
      setEmailError('Enter a valid email address')
      return
    }
    setEmailError('')
    handleSignIn(email)
  }

  const isDisabled = loadingEmail !== null

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#0F0A1E] via-[#1E1040] to-[#2D1B69]">
      <div className="w-full max-w-sm mx-4">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-900/40">
            <span className="text-white font-bold text-2xl leading-none">S</span>
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">Spekit</span>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-2xl">
          <h1 className="text-xl font-bold text-white mb-1">Sign in to Spekit</h1>
          <p className="text-violet-200/60 text-sm mb-6">Choose an account to continue</p>

          <div className="flex flex-col gap-3">
            {USERS.map((u) => {
              const isLoading = loadingEmail === u.email
              return (
                <button
                  key={u.email}
                  type="button"
                  onClick={() => handleSignIn(u.email)}
                  disabled={isDisabled}
                  className="w-full flex items-center gap-3 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed border border-white/15 hover:border-white/30 rounded-xl px-4 py-3 transition-all text-left"
                >
                  <div className={`w-9 h-9 rounded-full ${u.color} flex items-center justify-center shrink-0`}>
                    {isLoading ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <span className="text-white text-xs font-bold">{u.initials}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-semibold leading-none">{u.name}</p>
                    <p className="text-violet-300/70 text-xs mt-1 truncate">{u.email}</p>
                  </div>
                  {!isLoading && (
                    <svg className="w-4 h-4 text-violet-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </button>
              )
            })}
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-violet-300/40 text-xs font-medium">or use another account</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          {/* Custom email */}
          <form onSubmit={handleCustomSignIn} className="flex flex-col gap-3">
            <div>
              <input
                type="email"
                value={customEmail}
                onChange={(e) => { setCustomEmail(e.target.value); setEmailError('') }}
                placeholder="your@email.com"
                disabled={isDisabled}
                className="w-full bg-white/10 border border-white/15 focus:border-violet-400 focus:outline-none rounded-xl px-4 py-3 text-white text-sm placeholder:text-violet-300/40 disabled:opacity-50 transition-colors"
              />
              {emailError && <p className="text-red-400 text-xs mt-1.5 ml-1">{emailError}</p>}
            </div>
            <button
              type="submit"
              disabled={isDisabled || !customEmail.trim()}
              className="w-full bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              {loadingEmail && !USERS.find(u => u.email === loadingEmail) ? (
                <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in…</>
              ) : (
                'Continue with this email'
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-violet-300/40 text-xs mt-6">
          Demo app — no real Google OAuth
        </p>
      </div>
    </div>
  )
}
