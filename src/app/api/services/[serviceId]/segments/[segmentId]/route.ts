import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function PATCH(
  req: NextRequest,
  { params }: { params: { serviceId: string; segmentId: string } }
) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { title, notes, type, order } = body

  const updated = await prisma.serviceSegment.update({
    where: { id: params.segmentId },
    data: {
      ...(title && { title }),
      ...(notes !== undefined && { notes }),
      ...(type && { type }),
      ...(order !== undefined && { order }),
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { serviceId: string; segmentId: string } }
) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.serviceSegment.delete({ where: { id: params.segmentId } })
  return NextResponse.json({ success: true })
}
