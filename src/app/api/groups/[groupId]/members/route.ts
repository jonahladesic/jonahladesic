import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function POST(req: NextRequest, { params }: { params: { groupId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const group = await prisma.group.findUnique({ where: { id: params.groupId } })
  if (!group) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (!isAdmin(user.role) && group.leaderId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { userId } = body
  if (!userId) return NextResponse.json({ error: 'Missing userId' }, { status: 400 })

  await prisma.groupMember.upsert({
    where: { userId_groupId: { userId, groupId: params.groupId } },
    update: {},
    create: { userId, groupId: params.groupId },
  })

  return NextResponse.json({ success: true })
}

export async function DELETE(req: NextRequest, { params }: { params: { groupId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const group = await prisma.group.findUnique({ where: { id: params.groupId } })
  if (!group) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  if (!isAdmin(user.role) && group.leaderId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const userId = searchParams.get('userId')
  if (!userId) return NextResponse.json({ error: 'Missing userId' }, { status: 400 })

  await prisma.groupMember.delete({
    where: { userId_groupId: { userId, groupId: params.groupId } },
  })

  return NextResponse.json({ success: true })
}
