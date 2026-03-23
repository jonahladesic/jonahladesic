import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function GET(req: NextRequest, { params }: { params: { userId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const target = await prisma.user.findUnique({
    where: { id: params.userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      avatarUrl: true,
      createdAt: true,
      groupMemberships: {
        include: { group: { select: { id: true, name: true, type: true } } },
      },
      assignments: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: {
          segment: {
            include: { servicePlan: { select: { id: true, date: true, title: true } } },
          },
        },
      },
    },
  })

  if (!target) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(target)
}

export async function PATCH(req: NextRequest, { params }: { params: { userId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  // Users can edit themselves; admins can edit anyone
  if (user.id !== params.userId && !isAdmin(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { name, phone, password, role } = body

  const data: Record<string, string> = {}
  if (name) data.name = name
  if (phone !== undefined) data.phone = phone
  if (password) data.passwordHash = await bcrypt.hash(password, 10)
  if (role && isAdmin(user.role)) data.role = role

  const updated = await prisma.user.update({
    where: { id: params.userId },
    data,
    select: { id: true, name: true, email: true, phone: true, role: true },
  })

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: { userId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.user.delete({ where: { id: params.userId } })
  return NextResponse.json({ success: true })
}
