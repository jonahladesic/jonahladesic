import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'
import { createNotification } from '@/lib/notifications'

export async function GET(req: NextRequest, { params }: { params: { groupId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const { searchParams } = new URL(req.url)
  const isAnnouncement = searchParams.get('announcements') === 'true'
  const cursor = searchParams.get('cursor')
  const limit = 50

  const messages = await prisma.message.findMany({
    where: {
      groupId: params.groupId,
      ...(searchParams.has('announcements') ? { isAnnouncement } : {}),
    },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } },
    },
    orderBy: { createdAt: 'asc' },
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    take: limit,
  })

  return NextResponse.json(messages)
}

export async function POST(req: NextRequest, { params }: { params: { groupId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const body = await req.json()
  const { content, isAnnouncement } = body

  if (!content?.trim()) {
    return NextResponse.json({ error: 'Message cannot be empty' }, { status: 400 })
  }

  // Only leader or admin can post announcements
  if (isAnnouncement) {
    const group = await prisma.group.findUnique({ where: { id: params.groupId } })
    if (!group) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    if (group.leaderId !== user.id && user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Only leaders can post announcements' }, { status: 403 })
    }
  }

  const message = await prisma.message.create({
    data: {
      groupId: params.groupId,
      userId: user.id,
      content: content.trim(),
      isAnnouncement: isAnnouncement ?? false,
    },
    include: {
      user: { select: { id: true, name: true, avatarUrl: true } },
    },
  })

  // Notify group members (excluding sender)
  const members = await prisma.groupMember.findMany({
    where: { groupId: params.groupId, userId: { not: user.id } },
    select: { userId: true },
  })

  const group = await prisma.group.findUnique({
    where: { id: params.groupId },
    select: { name: true },
  })

  await Promise.all(
    members.map((m) =>
      createNotification({
        userId: m.userId,
        type: 'NEW_MESSAGE',
        title: isAnnouncement ? `Announcement in ${group?.name}` : `New message in ${group?.name}`,
        body: `${user.name}: ${content.trim().slice(0, 100)}`,
        link: `/groups/${params.groupId}/chat`,
      })
    )
  )

  return NextResponse.json(message, { status: 201 })
}
