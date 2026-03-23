import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function GET(req: NextRequest) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const { searchParams } = new URL(req.url)
  const upcoming = searchParams.get('upcoming') === 'true'

  const services = await prisma.servicePlan.findMany({
    where: upcoming ? { date: { gte: new Date() } } : {},
    include: {
      segments: {
        include: {
          assignments: {
            include: { user: { select: { id: true, name: true, avatarUrl: true } } },
          },
        },
        orderBy: { order: 'asc' },
      },
      _count: { select: { segments: true } },
    },
    orderBy: { date: 'asc' },
  })

  return NextResponse.json(services)
}

export async function POST(req: NextRequest) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { date, title, notes, status } = body

  if (!date || !title) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  // Default segments
  const defaultSegments = [
    { order: 1, type: 'WORSHIP_OPENING', title: 'Opening Worship' },
    { order: 2, type: 'COMMUNITY_UPDATES', title: 'Community Updates' },
    { order: 3, type: 'SERMON', title: 'Sermon' },
    { order: 4, type: 'WORSHIP_COMMUNION', title: 'Worship & Communion' },
    { order: 5, type: 'CLOSE', title: 'Close' },
  ]

  const service = await prisma.servicePlan.create({
    data: {
      date: new Date(date),
      title,
      notes,
      status: status || 'DRAFT',
      segments: { create: defaultSegments },
    },
    include: {
      segments: { orderBy: { order: 'asc' } },
    },
  })

  return NextResponse.json(service, { status: 201 })
}
