import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/auth-helpers'

export async function POST(req: NextRequest) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const { servicePlanId, status, notes } = await req.json()

  if (!servicePlanId || !status) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const availability = await prisma.availability.upsert({
    where: {
      userId_servicePlanId: { userId: user.id, servicePlanId },
    },
    update: { status, notes },
    create: { userId: user.id, servicePlanId, status, notes },
  })

  return NextResponse.json(availability)
}
