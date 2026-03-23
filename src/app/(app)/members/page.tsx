import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials } from '@/lib/utils'
import { Plus, Users } from 'lucide-react'

export default async function MembersPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as { role?: string })?.role ?? 'MEMBER'
  if (role === 'MEMBER') redirect('/dashboard')

  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      _count: { select: { groupMemberships: true, assignments: true } },
    },
    orderBy: { name: 'asc' },
  })

  const roleBadge = (r: string) => {
    const map: Record<string, string> = {
      ADMIN: 'bg-red-100 text-red-700',
      LEADER: 'bg-blue-100 text-blue-700',
      MEMBER: 'bg-gray-100 text-gray-600',
    }
    return map[r] ?? map.MEMBER
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Members</h1>
          <p className="text-sm text-gray-500 mt-1">{users.length} total members</p>
        </div>
        {role === 'ADMIN' && (
          <Link href="/members/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Add Member
            </Button>
          </Link>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-3">
        {users.map((user) => (
          <Link key={user.id} href={`/members/${user.id}`}>
            <Card className="hover:border-blue-200 hover:shadow-sm transition-all cursor-pointer">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className="bg-blue-100 text-blue-700">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 truncate">{user.name}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${roleBadge(user.role)}`}>
                        {user.role}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 truncate">{user.email}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {user._count.groupMemberships} teams &middot; {user._count.assignments} assignments
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {users.length === 0 && (
        <div className="text-center py-16">
          <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No members yet</p>
        </div>
      )}
    </div>
  )
}
