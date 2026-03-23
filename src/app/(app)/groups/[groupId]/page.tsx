import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { GROUP_TYPE_LABELS, GROUP_TYPE_COLORS, getInitials } from '@/lib/utils'
import { MessageSquare, ArrowLeft, UserMinus, UserPlus } from 'lucide-react'
import { AddMemberDialog } from '@/components/groups/AddMemberDialog'
import { RemoveMemberButton } from '@/components/groups/RemoveMemberButton'

export default async function GroupDetailPage({ params }: { params: { groupId: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as { role?: string })?.role ?? 'MEMBER'
  const userId = (session?.user as { id?: string })?.id ?? ''

  const group = await prisma.group.findUnique({
    where: { id: params.groupId },
    include: {
      leader: { select: { id: true, name: true, email: true } },
      members: {
        include: {
          user: { select: { id: true, name: true, email: true, phone: true, role: true } },
        },
        orderBy: { user: { name: 'asc' } },
      },
    },
  })

  if (!group) notFound()

  const canManage = role === 'ADMIN' || group.leaderId === userId
  const memberIds = group.members.map((m) => m.userId)

  // For add member dialog
  const nonMembers = canManage
    ? await prisma.user.findMany({
        where: { id: { notIn: memberIds } },
        select: { id: true, name: true, email: true },
        orderBy: { name: 'asc' },
      })
    : []

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-start gap-3">
        <Link href="/groups">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${GROUP_TYPE_COLORS[group.type]}`}>
              {GROUP_TYPE_LABELS[group.type]}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{group.name}</h1>
          <p className="text-gray-500 text-sm">Led by {group.leader.name} &middot; {group.members.length} members</p>
        </div>
        <Link href={`/groups/${group.id}/chat`}>
          <Button variant="outline" className="gap-1.5">
            <MessageSquare className="h-4 w-4" />
            Chat
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Members</CardTitle>
          {canManage && <AddMemberDialog groupId={group.id} nonMembers={nonMembers} />}
        </CardHeader>
        <CardContent className="p-0">
          {group.members.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-6">No members yet</p>
          ) : (
            <div className="divide-y">
              {group.members.map(({ user }) => (
                <div key={user.id} className="flex items-center justify-between px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-blue-100 text-blue-700 text-sm">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {user.name}
                        {user.id === group.leaderId && (
                          <span className="ml-2 text-xs text-blue-600 font-medium">Leader</span>
                        )}
                        {user.id === userId && (
                          <span className="ml-1 text-xs text-gray-400">(you)</span>
                        )}
                      </p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                  {canManage && user.id !== group.leaderId && (
                    <RemoveMemberButton groupId={group.id} userId={user.id} userName={user.name} />
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
