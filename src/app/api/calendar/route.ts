import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'

export async function GET(req: NextRequest) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const { searchParams } = new URL(req.url)
  const start = searchParams.get('start')
  const end = searchParams.get('end')

  if (!start || !end) {
    return NextResponse.json({ error: 'Missing start or end' }, { status: 400 })
  }

  const services = await prisma.servicePlan.findMany({
    where: {
      date: {
        gte: new Date(start),
        lte: new Date(end),
      },
    },
    include: {
      segments: {
        include: {
          assignments: {
            include: {
              user: { select: { id: true, name: true, email: true, avatarUrl: true, role: true } },
            },
          },
          assignedGroup: { select: { id: true, name: true, type: true } },
        },
        orderBy: { order: 'asc' },
      },
      availabilities: {
        where: { userId: user.id },
      },
    },
    orderBy: { date: 'asc' },
  })

  // Get user's assignments across all services in range
  const myAssignments = await prisma.assignment.findMany({
    where: {
      userId: user.id,
      segment: {
        servicePlan: {
          date: {
            gte: new Date(start),
            lte: new Date(end),
          },
        },
      },
    },
    include: {
      segment: {
        include: {
          servicePlan: { select: { id: true, date: true, title: true, status: true } },
        },
      },
    },
  })

  return NextResponse.json({ services, myAssignments })
}
