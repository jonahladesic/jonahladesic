import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { requireAuth, isAdmin } from '@/lib/auth-helpers'

export async function GET(req: NextRequest) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user

  const { searchParams } = new URL(req.url)
  const groupId = searchParams.get('groupId')
  const excludeGroupId = searchParams.get('excludeGroupId')

  if (groupId) {
    // Members not in the group
    const groupMembers = await prisma.groupMember.findMany({
      where: { groupId },
      select: { userId: true },
    })
    const memberIds = groupMembers.map((m) => m.userId)
    const users = await prisma.user.findMany({
      where: excludeGroupId ? { id: { notIn: memberIds } } : {},
      select: { id: true, name: true, email: true, phone: true, role: true, avatarUrl: true },
      orderBy: { name: 'asc' },
    })
    return NextResponse.json(users)
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      avatarUrl: true,
      createdAt: true,
      _count: { select: { groupMemberships: true, assignments: true } },
    },
    orderBy: { name: 'asc' },
  })

  return NextResponse.json(users)
}

export async function POST(req: NextRequest) {
  const user = await requireAuth()
  if (user instanceof NextResponse) return user
  if (!isAdmin(user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await req.json()
  const { name, email, phone, role, password } = body

  if (!name || !email || !password) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
  }

  const passwordHash = await bcrypt.hash(password, 10)
  const newUser = await prisma.user.create({
    data: { name, email, phone, role: role || 'MEMBER', passwordHash },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
  })

  return NextResponse.json(newUser, { status: 201 })
}
