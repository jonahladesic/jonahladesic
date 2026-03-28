import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { NextResponse } from 'next/server'

export interface SessionUser {
  id: string
  name: string
  email: string
  role: string
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions)
  if (!session?.user) return null
  return session.user as SessionUser
}

export async function requireAuth(): Promise<SessionUser | NextResponse> {
  const user = await getCurrentUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  return user
}

export function isAdmin(role: string) {
  return role === 'ADMIN'
}

export function isLeaderOrAdmin(role: string) {
  return role === 'ADMIN' || role === 'LEADER'
}
