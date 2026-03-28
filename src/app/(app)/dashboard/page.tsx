import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, STATUS_COLORS, SEGMENT_TYPE_LABELS } from '@/lib/utils'
import { Calendar, Users, CheckCircle, Clock, AlertCircle, ArrowRight } from 'lucide-react'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string })?.id ?? ''
  const role = (session?.user as { role?: string })?.role ?? 'MEMBER'

  // Upcoming services
  const upcomingServices = await prisma.servicePlan.findMany({
    where: { date: { gte: new Date() } },
    include: {
      segments: {
        include: { assignments: true },
        orderBy: { order: 'asc' },
      },
    },
    orderBy: { date: 'asc' },
    take: 3,
  })

  // My pending assignments
  const myAssignments = await prisma.assignment.findMany({
    where: { userId, status: { in: ['PENDING', 'ACCEPTED'] } },
    include: {
      segment: {
        include: { servicePlan: true },
      },
    },
    orderBy: { segment: { servicePlan: { date: 'asc' } } },
    take: 5,
  })

  // My groups
  const myGroups = await prisma.group.findMany({
    where: {
      OR: [{ leaderId: userId }, { members: { some: { userId } } }],
    },
    include: { _count: { select: { members: true } } },
    take: 4,
  })

  const pendingCount = myAssignments.filter((a) => a.status === 'PENDING').length
  const acceptedCount = myAssignments.filter((a) => a.status === 'ACCEPTED').length

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back, {session?.user?.name?.split(' ')[0]}</h1>
        <p className="text-gray-500 text-sm mt-1">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-yellow-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingCount}</p>
                <p className="text-xs text-gray-500">Pending</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{acceptedCount}</p>
                <p className="text-xs text-gray-500">Accepted</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{upcomingServices.length}</p>
                <p className="text-xs text-gray-500">Services</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{myGroups.length}</p>
                <p className="text-xs text-gray-500">Groups</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* My Assignments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">My Assignments</CardTitle>
            <Link href="/assignments">
              <Button variant="ghost" size="sm" className="text-xs gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {myAssignments.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No upcoming assignments</p>
            ) : (
              myAssignments.map((assignment) => (
                <Link key={assignment.id} href={`/services/${assignment.segment.servicePlanId}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{assignment.roleName}</p>
                      <p className="text-xs text-gray-500">
                        {assignment.segment.title} &middot;{' '}
                        {new Date(assignment.segment.servicePlan.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ml-2 ${STATUS_COLORS[assignment.status]}`}>
                      {assignment.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        {/* Upcoming Services */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">Upcoming Services</CardTitle>
            <Link href="/services">
              <Button variant="ghost" size="sm" className="text-xs gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingServices.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">No upcoming services</p>
            ) : (
              upcomingServices.map((service) => {
                const totalAssignments = service.segments.reduce((sum, s) => sum + s.assignments.length, 0)
                const pendingAssignments = service.segments.reduce(
                  (sum, s) => sum + s.assignments.filter((a) => a.status === 'PENDING').length,
                  0
                )
                return (
                  <Link key={service.id} href={`/services/${service.id}`}>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{service.title}</p>
                        <p className="text-xs text-gray-500">
                          {formatDate(service.date)} &middot; {totalAssignments} assigned
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        {pendingAssignments > 0 && (
                          <span className="flex items-center gap-1 text-xs text-yellow-700">
                            <AlertCircle className="h-3 w-3" />
                            {pendingAssignments}
                          </span>
                        )}
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[service.status]}`}>
                          {service.status}
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* My Groups */}
      {myGroups.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base">My Teams</CardTitle>
            <Link href="/groups">
              <Button variant="ghost" size="sm" className="text-xs gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {myGroups.map((group) => (
                <Link key={group.id} href={`/groups/${group.id}`}>
                  <div className="p-3 rounded-lg border hover:border-blue-200 hover:bg-blue-50 transition-colors cursor-pointer">
                    <p className="text-sm font-medium text-gray-900">{group.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{group._count.members} members</p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
