import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'
import { createAssignmentNotification } from '@/lib/notifications'

export async function POST(
  req: NextRequest,
  { params }: { params: { serviceId: string; segmentId: string } }
) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { presetId, arrivalTime } = body

  if (!presetId) {
    return NextResponse.json({ error: 'Missing presetId' }, { status: 400 })
  }

  // Get preset with members
  const preset = await prisma.teamPreset.findUnique({
    where: { id: presetId },
    include: {
      members: {
        include: { user: { select: { id: true, name: true } } },
      },
    },
  })

  if (!preset) {
    return NextResponse.json({ error: 'Preset not found' }, { status: 404 })
  }

  // Get segment info for notifications
  const segment = await prisma.serviceSegment.findUnique({
    where: { id: params.segmentId },
    include: { servicePlan: true },
  })

  if (!segment) {
    return NextResponse.json({ error: 'Segment not found' }, { status: 404 })
  }

  // Create assignments for each team member (skip duplicates)
  const results = []
  for (const member of preset.members) {
    const existing = await prisma.assignment.findFirst({
      where: { segmentId: params.segmentId, userId: member.userId },
    })

    if (!existing) {
      const assignment = await prisma.assignment.create({
        data: {
          segmentId: params.segmentId,
          userId: member.userId,
          roleName: member.roleName,
          arrivalTime: arrivalTime || null,
        },
      })
      results.push(assignment)

      // Send notification
      await createAssignmentNotification({
        userId: member.userId,
        roleName: member.roleName,
        segmentTitle: segment.title,
        serviceDate: segment.servicePlan.date,
        serviceId: params.serviceId,
      })
    }
  }

  return NextResponse.json({ assigned: results.length, total: preset.members.length }, { status: 201 })
}
