import { getServerSession } from 'next-auth'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatDate, STATUS_COLORS } from '@/lib/utils'
import { Pencil, ArrowLeft } from 'lucide-react'
import { RunOfShow } from '@/components/services/RunOfShow'

export default async function ServiceDetailPage({ params }: { params: { serviceId: string } }) {
  const session = await getServerSession(authOptions)
  const role = (session?.user as { role?: string })?.role ?? 'MEMBER'
  const userId = (session?.user as { id?: string })?.id ?? ''

  const service = await prisma.servicePlan.findUnique({
    where: { id: params.serviceId },
    include: {
      segments: {
        include: {
          assignments: {
            include: {
              user: { select: { id: true, name: true, email: true, avatarUrl: true, role: true } },
            },
          },
          assignedGroup: { select: { id: true, name: true, type: true } },
        },
        orderBy: { order: 'asc' },
      },
    },
  })

  if (!service) notFound()

  // Fetch all users for assignment dialog (admin only)
  const allUsers = role === 'ADMIN'
    ? await prisma.user.findMany({
        select: { id: true, name: true, email: true, role: true },
        orderBy: { name: 'asc' },
      })
    : []

  // Fetch team presets (admin only)
  const teamPresets = role === 'ADMIN'
    ? await prisma.teamPreset.findMany({
        include: {
          members: {
            include: {
              user: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { name: 'asc' },
      })
    : []

  // Fetch groups with members (admin only)
  const groups = role === 'ADMIN'
    ? await prisma.group.findMany({
        select: {
          id: true,
          name: true,
          type: true,
          members: {
            include: {
              user: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { name: 'asc' },
      })
    : []

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link href="/services">
            <Button variant="ghost" size="icon" className="shrink-0 mt-0.5">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{service.title}</h1>
            <p className="text-gray-500 text-sm mt-1">{formatDate(service.date)}</p>
            {service.notes && (
              <p className="text-sm text-gray-600 mt-1 italic">{service.notes}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[service.status]}`}>
            {service.status}
          </span>
          {role === 'ADMIN' && (
            <Link href={`/services/${service.id}/edit`}>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
            </Link>
          )}
        </div>
      </div>

      <RunOfShow
        service={service}
        allUsers={allUsers}
        currentUserId={userId}
        isAdmin={role === 'ADMIN'}
        serviceId={service.id}
        teamPresets={teamPresets}
        groups={groups}
      />
    </div>
  )
}
