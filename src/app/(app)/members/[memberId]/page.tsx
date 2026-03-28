import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ArrowLeft, Phone, Mail } from 'lucide-react'
import { getInitials, formatDate, STATUS_COLORS, GROUP_TYPE_COLORS, GROUP_TYPE_LABELS } from '@/lib/utils'

export default async function MemberProfilePage({ params }: { params: { memberId: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as { role?: string })?.role ?? 'MEMBER'
  if (role === 'MEMBER') redirect('/dashboard')

  const member = await prisma.user.findUnique({
    where: { id: params.memberId },
    include: {
      groupMemberships: {
        include: { group: { select: { id: true, name: true, type: true } } },
      },
      assignments: {
        orderBy: { createdAt: 'desc' },
        take: 15,
        include: {
          segment: {
            include: { servicePlan: { select: { id: true, date: true, title: true } } },
          },
        },
      },
    },
  })

  if (!member) notFound()

  const roleBadge: Record<string, string> = {
    ADMIN: 'bg-red-100 text-red-700',
    LEADER: 'bg-blue-100 text-blue-700',
    MEMBER: 'bg-gray-100 text-gray-600',
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/members">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex items-center gap-4">
          <Avatar className="h-14 w-14">
            <AvatarFallback className="bg-blue-100 text-blue-700 text-lg">
              {getInitials(member.name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{member.name}</h1>
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${roleBadge[member.role]}`}>
                {member.role}
              </span>
            </div>
            <div className="flex items-center gap-4 mt-1">
              <span className="text-sm text-gray-500 flex items-center gap-1">
                <Mail className="h-3.5 w-3.5" /> {member.email}
              </span>
              {member.phone && (
                <span className="text-sm text-gray-500 flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5" /> {member.phone}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Teams ({member.groupMemberships.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {member.groupMemberships.length === 0 ? (
              <p className="text-sm text-gray-500">Not in any groups</p>
            ) : (
              member.groupMemberships.map(({ group }) => (
                <Link key={group.id} href={`/groups/${group.id}`}>
                  <div className="flex items-center gap-2 p-2 rounded-md hover:bg-gray-50">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${GROUP_TYPE_COLORS[group.type]}`}>
                      {GROUP_TYPE_LABELS[group.type]}
                    </span>
                    <span className="text-sm text-gray-900">{group.name}</span>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Recent Assignments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {member.assignments.length === 0 ? (
              <p className="text-sm text-gray-500">No assignments yet</p>
            ) : (
              member.assignments.slice(0, 8).map((a) => (
                <Link key={a.id} href={`/services/${a.segment.servicePlanId}`}>
                  <div className="flex items-center justify-between p-2 rounded-md hover:bg-gray-50">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{a.roleName}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(a.segment.servicePlan.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ml-2 ${STATUS_COLORS[a.status]}`}>
                      {a.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
