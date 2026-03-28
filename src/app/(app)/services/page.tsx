import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, STATUS_COLORS } from '@/lib/utils'
import { Plus, Calendar, AlertCircle } from 'lucide-react'

export default async function ServicesPage() {
  const session = await getServerSession(authOptions)
  const role = (session?.user as { role?: string })?.role ?? 'MEMBER'

  const services = await prisma.servicePlan.findMany({
    include: {
      segments: {
        include: { assignments: true },
      },
      _count: { select: { segments: true } },
    },
    orderBy: { date: 'asc' },
  })

  const upcoming = services.filter((s) => new Date(s.date) >= new Date())
  const past = services.filter((s) => new Date(s.date) < new Date())

  function ServiceItem({ service }: { service: typeof services[0] }) {
    const totalAssignments = service.segments.reduce((sum, s) => sum + s.assignments.length, 0)
    const pendingAssignments = service.segments.reduce(
      (sum, s) => sum + s.assignments.filter((a) => a.status === 'PENDING').length,
      0
    )
    const declinedAssignments = service.segments.reduce(
      (sum, s) => sum + s.assignments.filter((a) => a.status === 'DECLINED').length,
      0
    )

    return (
      <Link href={`/services/${service.id}`}>
        <Card className="hover:border-blue-200 hover:shadow-sm transition-all cursor-pointer">
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-4 min-w-0">
                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex flex-col items-center justify-center shrink-0">
                  <span className="text-xs text-blue-600 font-medium">
                    {new Date(service.date).toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                  <span className="text-lg font-bold text-blue-700 leading-none">
                    {new Date(service.date).getDate()}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 truncate">{service.title}</h3>
                  <p className="text-sm text-gray-500">
                    {formatDate(service.date)} &middot; {service._count.segments} segments
                  </p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-xs text-gray-500">{totalAssignments} assigned</span>
                    {pendingAssignments > 0 && (
                      <span className="flex items-center gap-1 text-xs text-yellow-700">
                        <AlertCircle className="h-3 w-3" />
                        {pendingAssignments} pending
                      </span>
                    )}
                    {declinedAssignments > 0 && (
                      <span className="text-xs text-red-600">{declinedAssignments} declined</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="shrink-0">
                <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[service.status]}`}>
                  {service.status}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    )
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Services</h1>
          <p className="text-sm text-gray-500 mt-1">Sunday service plans and run of show</p>
        </div>
        {role === 'ADMIN' && (
          <Link href="/services/new">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              New Service
            </Button>
          </Link>
        )}
      </div>

      {upcoming.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Upcoming</h2>
          {upcoming.map((s) => (
            <ServiceItem key={s.id} service={s} />
          ))}
        </div>
      )}

      {past.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Past</h2>
          {past.map((s) => (
            <ServiceItem key={s.id} service={s} />
          ))}
        </div>
      )}

      {services.length === 0 && (
        <div className="text-center py-16">
          <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No services yet</p>
          {role === 'ADMIN' && (
            <Link href="/services/new">
              <Button className="mt-4">Create first service</Button>
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
