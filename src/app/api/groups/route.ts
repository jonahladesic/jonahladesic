import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET(req: NextRequest) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const { searchParams } = new URL(req.url)
  const mine = searchParams.get('mine') === 'true'

  const groups = await prisma.group.findMany({
    where: mine
      ? {
          OR: [
            { leaderId: user.id },
            { members: { some: { userId: user.id } } },
          ],
        }
      : undefined,
    include: {
      leader: { select: { id: true, name: true, email: true, avatarUrl: true } },
      _count: { select: { members: true, messages: true } },
    },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(groups)
}

export async function POST(req: NextRequest) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  if (user.role !== 'ADMIN' && user.role !== 'LEADER') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { name, type, leaderId } = body

  if (!name || !type || !leaderId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const group = await prisma.group.create({
    data: {
      name,
      type,
      leaderId,
      members: { create: { userId: leaderId } },
    },
    include: {
      leader: { select: { id: true, name: true, email: true } },
      _count: { select: { members: true } },
    },
  })

  return NextResponse.json(group, { status: 201 })
}
