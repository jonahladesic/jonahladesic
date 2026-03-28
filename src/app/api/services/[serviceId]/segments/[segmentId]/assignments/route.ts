import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'
import { createAssignmentNotification } from '@/lib/notifications'

export async function GET(
  req: NextRequest,
  { params }: { params: { serviceId: string; segmentId: string } }
) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const assignments = await prisma.assignment.findMany({
    where: { segmentId: params.segmentId },
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true, role: true } },
    },
  })

  return NextResponse.json(assignments)
}

export async function POST(
  req: NextRequest,
  { params }: { params: { serviceId: string; segmentId: string } }
) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { userId, roleName, notes } = body

  if (!userId || !roleName) {
    return NextResponse.json({ error: 'Missing userId or roleName' }, { status: 400 })
  }

  // Check for duplicate
  const existing = await prisma.assignment.findFirst({
    where: { segmentId: params.segmentId, userId },
  })
  if (existing) {
    return NextResponse.json({ error: 'Already assigned' }, { status: 409 })
  }

  const assignment = await prisma.assignment.create({
    data: { segmentId: params.segmentId, userId, roleName, notes, arrivalTime: body.arrivalTime || null },
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  })

  // Send notification
  const segment = await prisma.serviceSegment.findUnique({
    where: { id: params.segmentId },
    include: { servicePlan: true },
  })

  if (segment) {
    await createAssignmentNotification({
      userId,
      roleName,
      segmentTitle: segment.title,
      serviceDate: segment.servicePlan.date,
      serviceId: params.serviceId,
    })
  }

  return NextResponse.json(assignment, { status: 201 })
}
