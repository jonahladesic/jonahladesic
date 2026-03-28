import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function POST(req: NextRequest, { params }: { params: { presetId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { userId, roleName } = await req.json()
  if (!userId || !roleName) {
    return NextResponse.json({ error: 'Missing userId or roleName' }, { status: 400 })
  }

  const member = await prisma.teamPresetMember.upsert({
    where: { presetId_userId: { presetId: params.presetId, userId } },
    update: { roleName },
    create: { presetId: params.presetId, userId, roleName },
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
  })

  return NextResponse.json(member, { status: 201 })
}

export async function DELETE(req: NextRequest, { params }: { params: { presetId: string } }) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(req.url)
  const userId = searchParams.get('userId')
  if (!userId) return NextResponse.json({ error: 'Missing userId' }, { status: 400 })

  await prisma.teamPresetMember.delete({
    where: { presetId_userId: { presetId: params.presetId, userId } },
  })

  return NextResponse.json({ success: true })
}
