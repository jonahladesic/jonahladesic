import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'

export async function PATCH(req: NextRequest, { params }: { params: { notificationId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const notif = await prisma.notification.findUnique({ where: { id: params.notificationId } })
  if (!notif) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (notif.userId !== user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const updated = await prisma.notification.update({
    where: { id: params.notificationId },
    data: { read: true },
  })

  return NextResponse.json(updated)
}
