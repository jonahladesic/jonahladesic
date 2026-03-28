import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function GET(req: NextRequest, { params }: { params: { serviceId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const segments = await prisma.serviceSegment.findMany({
    where: { servicePlanId: params.serviceId },
    include: {
      assignments: {
        include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
      },
    },
    orderBy: { order: 'asc' },
  })

  return NextResponse.json(segments)
}

export async function POST(req: NextRequest, { params }: { params: { serviceId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { type, title, notes, order } = body

  // Find max order if not specified
  let segOrder = order
  if (segOrder === undefined) {
    const maxOrder = await prisma.serviceSegment.aggregate({
      where: { servicePlanId: params.serviceId },
      _max: { order: true },
    })
    segOrder = (maxOrder._max.order ?? 0) + 1
  }

  const segment = await prisma.serviceSegment.create({
    data: {
      servicePlanId: params.serviceId,
      type: type || 'CUSTOM',
      title,
      notes,
      order: segOrder,
    },
  })

  return NextResponse.json(segment, { status: 201 })
}
