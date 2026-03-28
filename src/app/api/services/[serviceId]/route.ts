import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function GET(req: NextRequest, { params }: { params: { serviceId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const service = await prisma.servicePlan.findUnique({
    where: { id: params.serviceId },
    include: {
      segments: {
        include: {
          assignments: {
            include: { user: { select: { id: true, name: true, email: true, avatarUrl: true, role: true } } },
          },
        },
        orderBy: { order: 'asc' },
      },
    },
  })

  if (!service) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(service)
}

export async function PATCH(req: NextRequest, { params }: { params: { serviceId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { date, title, notes, status } = body

  const updated = await prisma.servicePlan.update({
    where: { id: params.serviceId },
    data: {
      ...(date && { date: new Date(date) }),
      ...(title && { title }),
      ...(notes !== undefined && { notes }),
      ...(status && { status }),
    },
    include: {
      segments: { orderBy: { order: 'asc' } },
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: { serviceId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.servicePlan.delete({ where: { id: params.serviceId } })
  return NextResponse.json({ success: true })
}
