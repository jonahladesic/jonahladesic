import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function GET(req: NextRequest, { params }: { params: { presetId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const preset = await prisma.teamPreset.findUnique({
    where: { id: params.presetId },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, avatarUrl: true } },
        },
      },
    },
  })

  if (!preset) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(preset)
}

export async function PATCH(req: NextRequest, { params }: { params: { presetId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const body = await req.json()
  const { name, type } = body

  const preset = await prisma.teamPreset.update({
    where: { id: params.presetId },
    data: { ...(name && { name }), ...(type && { type }) },
    include: {
      members: {
        include: {
          user: { select: { id: true, name: true, email: true } },
        },
      },
    },
  })

  return NextResponse.json(preset)
}

export async function DELETE(req: NextRequest, { params }: { params: { presetId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  await prisma.teamPreset.delete({ where: { id: params.presetId } })
  return NextResponse.json({ success: true })
}
