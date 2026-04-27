import NextAuth from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import crypto from 'crypto'

const USERS = [
  { id: '123456',     name: 'Sujay Nagaraj', email: 'sujay.nagaraj@workato.com', image: 'https://lh3.googleusercontent.com/a/default-user' },
  { id: '123456789',  name: 'Sujay N',        email: 'sujayn18@gmail.com',        image: 'https://lh3.googleusercontent.com/a/default-user' },
  { id: '987654321',  name: 'Sujay Demo',     email: 'sujay@demo.com',            image: 'https://lh3.googleusercontent.com/a/default-user' },
]

function emailToId(email: string): string {
  return crypto.createHash('sha256').update(email.toLowerCase().trim()).digest('hex').slice(0, 12)
}

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: 'Google',
      credentials: {
        email: { label: 'Email', type: 'text' },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim()
        if (!email || !email.includes('@')) return null
        const known = USERS.find((u) => u.email === email)
        if (known) return known
        return {
          id:    emailToId(email),
          name:  email.split('@')[0],
          email,
          image: 'https://lh3.googleusercontent.com/a/default-user',
        }
      },
    }),
  ],
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        // token.sub is automatically set to user.id by NextAuth
        (session.user as { id?: string }).id = token.sub
      }
      return session
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
})

export { handler as GET, handler as POST }
