import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { CalendarView } from '@/components/calendar/CalendarView'
import { startOfMonth, endOfMonth, addMonths, subMonths } from 'date-fns'

export default async function CalendarPage() {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as { id?: string })?.id ?? ''
  const role = (session?.user as { role?: string })?.role ?? 'MEMBER'
  const userName = session?.user?.name ?? ''

  // Fetch 3 months of data for smooth navigation
  const now = new Date()
  const rangeStart = startOfMonth(subMonths(now, 1))
  const rangeEnd = endOfMonth(addMonths(now, 2))

  const services = await prisma.servicePlan.findMany({
    where: {
      date: { gte: rangeStart, lte: rangeEnd },
    },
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
      availabilities: true,
    },
    orderBy: { date: 'asc' },
  })

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      <CalendarView
        initialServices={JSON.parse(JSON.stringify(services))}
        currentUserId={userId}
        currentUserName={userName}
        isAdmin={role === 'ADMIN'}
      />
    </div>
  )
}
