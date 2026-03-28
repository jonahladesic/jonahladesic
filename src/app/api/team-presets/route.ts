import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function GET(req: NextRequest) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const presets = await prisma.teamPreset.findMany({
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      },
    },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(presets)
}

export async function POST(req: NextRequest) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { name, type, members } = body

  if (!name || !type) {
    return NextResponse.json({ error: 'Missing name or type' }, { status: 400 })
  }

  const preset = await prisma.teamPreset.create({
    data: {
      name,
      type,
      members: members
        ? {
            create: members.map((m: { userId: string; roleName: string }) => ({
              userId: m.userId,
              roleName: m.roleName,
            })),
          }
        : undefined,
    },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      },
    },
  })

  return NextResponse.json(preset, { status: 201 })
}
