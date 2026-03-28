import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent } from '@/components/ui/card'
import { formatDate, STATUS_COLORS } from '@/lib/utils'
import { AssignmentActions } from '@/components/services/AssignmentActions'
import { CheckSquare } from 'lucide-react'

export default async function AssignmentsPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string })?.id ?? ''

  const assignments = await prisma.assignment.findMany({
    where: { userId },
    include: {
      segment: {
        include: {
          servicePlan: { select: { id: true, date: true, title: true, status: true } },
        },
      },
    },
    orderBy: { segment: { servicePlan: { date: 'asc' } } },
  })

  const upcoming = assignments.filter(
    (a) => new Date(a.segment.servicePlan.date) >= new Date()
  )
  const past = assignments.filter(
    (a) => new Date(a.segment.servicePlan.date) < new Date()
  )

  function AssignmentRow({ assignment }: { assignment: typeof assignments[0] }) {
    return (
      <div className="flex items-center justify-between gap-4 p-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${STATUS_COLORS[assignment.status]}`}
            >
              {assignment.status}
            </span>
            <span className="text-sm font-medium text-gray-900 truncate">{assignment.roleName}</span>
          </div>
          <p className="text-xs text-gray-500">
            {assignment.segment.title} &middot;{' '}
            <Link
              href={`/services/${assignment.segment.servicePlanId}`}
              className="text-blue-600 hover:underline"
            >
              {formatDate(assignment.segment.servicePlan.date)}
            </Link>
          </p>
        </div>
        {assignment.status === 'PENDING' && (
          <div className="shrink-0">
            <AssignmentActions assignmentId={assignment.id} />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Assignments</h1>
        <p className="text-sm text-gray-500 mt-1">Your upcoming service assignments</p>
      </div>

      {assignments.length === 0 && (
        <div className="text-center py-16">
          <CheckSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No assignments yet</p>
        </div>
      )}

      {upcoming.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Upcoming</h2>
          <Card>
            <CardContent className="p-0 divide-y">
              {upcoming.map((a) => (
                <AssignmentRow key={a.id} assignment={a} />
              ))}
            </CardContent>
          </Card>
        </div>
      )}

      {past.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Past</h2>
          <Card>
            <CardContent className="p-0 divide-y">
              {past.map((a) => (
                <AssignmentRow key={a.id} assignment={a} />
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
