import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { GROUP_TYPE_LABELS, GROUP_TYPE_COLORS } from '@/lib/utils'
import { Plus, Users, MessageSquare } from 'lucide-react'

export default async function GroupsPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as { role?: string })?.role ?? 'MEMBER'
  const userId = (session?.user as { id?: string })?.id ?? ''

  const groups = role === 'ADMIN'
    ? await prisma.group.findMany({
        include: {
          leader: { select: { id: true, name: true } },
          _count: { select: { members: true } },
        },
        orderBy: { name: 'asc' },
      })
    : await prisma.group.findMany({
        where: {
          OR: [{ leaderId: userId }, { members: { some: { userId } } }],
        },
        include: {
          leader: { select: { id: true, name: true } },
          _count: { select: { members: true } },
        },
        orderBy: { name: 'asc' },
      })

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Groups</h1>
          <p className="text-sm text-gray-500 mt-1">
            {role === 'ADMIN' ? 'All teams' : 'Teams you belong to'}
          </p>
        </div>
        {(role === 'ADMIN' || role === 'LEADER') && (
          <Link href="/groups/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Group
            </Button>
          </Link>
        )}
      </div>

      {groups.length === 0 && (
        <div className="text-center py-16">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No groups yet</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group) => (
          <Card key={group.id} className="hover:border-blue-200 hover:shadow-sm transition-all">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-3">
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${GROUP_TYPE_COLORS[group.type]}`}
                >
                  {GROUP_TYPE_LABELS[group.type]}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 text-lg mb-1">{group.name}</h3>
              <p className="text-sm text-gray-500 mb-4">
                Led by {group.leader.name} &middot; {group._count.members} members
              </p>
              <div className="flex gap-2">
                <Link href={`/groups/${group.id}`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs">
                    <Users className="h-3.5 w-3.5" />
                    View Team
                  </Button>
                </Link>
                <Link href={`/groups/${group.id}/chat`} className="flex-1">
                  <Button variant="outline" size="sm" className="w-full gap-1.5 text-xs">
                    <MessageSquare className="h-3.5 w-3.5" />
                    Chat
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
