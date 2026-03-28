import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function PATCH(req: NextRequest, { params }: { params: { assignmentId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const assignment = await prisma.assignment.findUnique({
    where: { id: params.assignmentId },
  })
  if (!assignment) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  // Members can only update their own assignments
  if (!isAdmin(user.role) && assignment.userId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { status, notes, roleName } = body

  const updated = await prisma.assignment.update({
    where: { id: params.assignmentId },
    data: {
      ...(status && { status }),
      ...(notes !== undefined && { notes }),
      ...(roleName && isAdmin(user.role) && { roleName }),
    },
    include: {
      user: { select: { id: true, name: true, email: true, avatarUrl: true } },
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: { assignmentId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.assignment.delete({ where: { id: params.assignmentId } })
  return NextResponse.json({ success: true })
}
