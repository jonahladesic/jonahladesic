import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function GET(req: NextRequest, { params }: { params: { groupId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const group = await prisma.group.findUnique({
    where: { id: params.groupId },
    include: {
      leader: { select: { id: true, name: true, email: true, avatarUrl: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true, phone: true, role: true, avatarUrl: true } } },
        orderBy: { user: { name: 'asc' } },
      },
      _count: { select: { members: true, messages: true } },
    },
  })

  if (!group) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(group)
}

export async function PATCH(req: NextRequest, { params }: { params: { groupId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const group = await prisma.group.findUnique({ where: { id: params.groupId } })
  if (!group) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (!isAdmin(user.role) && group.leaderId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { name, type, leaderId } = body

  const updated = await prisma.group.update({
    where: { id: params.groupId },
    data: { ...(name && { name }), ...(type && { type }), ...(leaderId && { leaderId }) },
    include: {
      leader: { select: { id: true, name: true, email: true } },
    },
  })

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: { groupId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.group.delete({ where: { id: params.groupId } })
  return NextResponse.json({ success: true })
}
