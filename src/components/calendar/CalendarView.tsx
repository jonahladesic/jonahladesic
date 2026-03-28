'use client'

import { useState, useMemo } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
  differenceInDays,
  parseISO,
  addWeeks,
  subWeeks,
} from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Zap,
  Sun,
  Sunset,
  Coffee,
  Music,
  Mic,
  Camera,
  Heart,
  Package,
} from 'lucide-react'
import { cn, getInitials, STATUS_COLORS } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'
import Link from 'next/link'

interface AssignmentData {
  id: string
  segmentId: string
  userId: string
  roleName: string
  status: string
  arrivalTime: string | null
  user?: { id: string; name: string; email: string; avatarUrl?: string | null; role: string }
}

interface SegmentData {
  id: string
  order: number
  type: string
  title: string
  notes?: string | null
  startTime?: string | null
  duration?: number | null
  assignedGroup?: { id: string; name: string; type: string } | null
  assignments: AssignmentData[]
}

interface ServiceData {
  id: string
  date: string
  title: string
  notes?: string | null
  status: string
  segments: SegmentData[]
  availabilities: { id: string; userId: string; status: string; notes?: string | null }[]
}

interface CalendarViewProps {
  initialServices: ServiceData[]
  currentUserId: string
  currentUserName: string
  isAdmin: boolean
}

const SEGMENT_ICONS: Record<string, typeof Clock> = {
  SETUP: Package,
  WORSHIP_OPENING: Music,
  COMMUNITY_UPDATES: Mic,
  SERMON: Sun,
  WORSHIP_COMMUNION: Heart,
  CLOSE: Sunset,
  TEARDOWN: Package,
  CUSTOM: Zap,
}

const SEGMENT_COLORS: Record<string, string> = {
  SETUP: 'bg-orange-500',
  WORSHIP_OPENING: 'bg-purple-500',
  COMMUNITY_UPDATES: 'bg-blue-500',
  SERMON: 'bg-emerald-500',
  WORSHIP_COMMUNION: 'bg-purple-400',
  CLOSE: 'bg-gray-500',
  TEARDOWN: 'bg-orange-400',
  CUSTOM: 'bg-indigo-500',
}

const SEGMENT_BG: Record<string, string> = {
  SETUP: 'bg-orange-50 border-orange-200',
  WORSHIP_OPENING: 'bg-purple-50 border-purple-200',
  COMMUNITY_UPDATES: 'bg-blue-50 border-blue-200',
  SERMON: 'bg-emerald-50 border-emerald-200',
  WORSHIP_COMMUNION: 'bg-purple-50 border-purple-200',
  CLOSE: 'bg-gray-50 border-gray-200',
  TEARDOWN: 'bg-orange-50 border-orange-200',
  CUSTOM: 'bg-indigo-50 border-indigo-200',
}

const ROLE_COLORS: Record<string, string> = {
  'Setup Lead': 'text-orange-700 bg-orange-100',
  'Setup Co-Lead': 'text-orange-600 bg-orange-50',
  'Chairs & Tables': 'text-orange-600 bg-orange-50',
  'Stage Setup': 'text-orange-600 bg-orange-50',
  'A/V Setup': 'text-yellow-700 bg-yellow-100',
  'Worship Leader': 'text-purple-700 bg-purple-100',
  'Vocalist': 'text-purple-600 bg-purple-50',
  'Guitarist': 'text-purple-600 bg-purple-50',
  'Drummer': 'text-purple-600 bg-purple-50',
  'Keys': 'text-purple-600 bg-purple-50',
  'Hospitality Lead': 'text-pink-700 bg-pink-100',
  'Welcome & Greeter': 'text-pink-600 bg-pink-50',
  'Coffee & Refreshments': 'text-pink-600 bg-pink-50',
  'Emcee': 'text-blue-700 bg-blue-100',
  'Speaker': 'text-emerald-700 bg-emerald-100',
  'Photographer': 'text-indigo-700 bg-indigo-100',
  'Prayer': 'text-blue-700 bg-blue-100',
  'Closing Prayer': 'text-blue-600 bg-blue-50',
  'Teardown Lead': 'text-orange-700 bg-orange-100',
  'Stage Breakdown': 'text-orange-600 bg-orange-50',
}

function formatTimeString(time: string | null | undefined): string {
  if (!time) return ''
  const [hours, minutes] = time.split(':').map(Number)
  const ampm = hours >= 12 ? 'PM' : 'AM'
  const displayHour = hours % 12 || 12
  return `${displayHour}:${minutes.toString().padStart(2, '0')} ${ampm}`
}

function getShortName(fullName: string): string {
  const parts = fullName.split(' ')
  if (parts.length >= 2) return `${parts[0]} ${parts[1][0]}.`
  return parts[0]
}

export function CalendarView({ initialServices, currentUserId, currentUserName, isAdmin }: CalendarViewProps) {
  const { toast } = useToast()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [view, setView] = useState<'month' | 'week' | 'schedule'>('month')
  const [services] = useState<ServiceData[]>(initialServices)
  const [availLoading, setAvailLoading] = useState(false)

  // Find next upcoming service
  const nextService = useMemo(() => {
    const now = new Date()
    return services.find(s => new Date(s.date) >= now)
  }, [services])

  const daysUntilNext = nextService
    ? differenceInDays(new Date(nextService.date), new Date())
    : null

  // Get services for a specific date
  function getServicesForDate(date: Date): ServiceData[] {
    return services.filter(s => isSameDay(new Date(s.date), date))
  }

  // Get user's assignments across all services
  const mySchedule = useMemo(() => {
    const items: {
      service: ServiceData
      segment: SegmentData
      assignment: AssignmentData
    }[] = []

    for (const service of services) {
      for (const segment of service.segments) {
        for (const assignment of segment.assignments) {
          if (assignment.userId === currentUserId) {
            items.push({ service, segment, assignment })
          }
        }
      }
    }

    return items.sort((a, b) => {
      const dateA = new Date(a.service.date).getTime()
      const dateB = new Date(b.service.date).getTime()
      if (dateA !== dateB) return dateA - dateB
      return a.segment.order - b.segment.order
    })
  }, [services, currentUserId])

  // Availability handler
  async function handleAvailability(servicePlanId: string, status: string) {
    setAvailLoading(true)
    try {
      const res = await fetch('/api/calendar/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ servicePlanId, status }),
      })
      if (!res.ok) throw new Error('Failed')
      toast({ title: 'Availability updated', description: `Marked as ${status.toLowerCase()}` })
    } catch {
      toast({ title: 'Error', description: 'Failed to update availability', variant: 'destructive' })
    } finally {
      setAvailLoading(false)
    }
  }

  // Month view calendar grid
  function renderMonthView() {
    const monthStart = startOfMonth(currentDate)
    const monthEnd = endOfMonth(currentDate)
    const calendarStart = startOfWeek(monthStart)
    const calendarEnd = endOfWeek(monthEnd)

    const weeks: Date[][] = []
    let day = calendarStart
    while (day <= calendarEnd) {
      const week: Date[] = []
      for (let i = 0; i < 7; i++) {
        week.push(day)
        day = addDays(day, 1)
      }
      weeks.push(week)
    }

    return (
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 border-b bg-gray-50">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="px-2 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wider">
              {d}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7 border-b last:border-b-0">
            {week.map((day, di) => {
              const dayServices = getServicesForDate(day)
              const isCurrentMonth = isSameMonth(day, currentDate)
              const isSelected = selectedDate && isSameDay(day, selectedDate)
              const today = isToday(day)
              const hasMyAssignment = dayServices.some(s =>
                s.segments.some(seg =>
                  seg.assignments.some(a => a.userId === currentUserId)
                )
              )

              return (
                <button
                  key={di}
                  onClick={() => setSelectedDate(day)}
                  className={cn(
                    'min-h-[100px] md:min-h-[120px] p-1.5 md:p-2 text-left transition-all border-r last:border-r-0 relative',
                    !isCurrentMonth && 'bg-gray-50/50',
                    isSelected && 'bg-blue-50 ring-2 ring-blue-500 ring-inset',
                    !isSelected && 'hover:bg-gray-50',
                  )}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={cn(
                        'inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-medium',
                        today && 'bg-blue-600 text-white',
                        !today && isCurrentMonth && 'text-gray-900',
                        !today && !isCurrentMonth && 'text-gray-400',
                      )}
                    >
                      {format(day, 'd')}
                    </span>
                    {hasMyAssignment && !today && (
                      <span className="w-2 h-2 rounded-full bg-blue-500" />
                    )}
                  </div>

                  <div className="space-y-1">
                    {dayServices.map(service => {
                      const myRoles = service.segments
                        .flatMap(seg => seg.assignments)
                        .filter(a => a.userId === currentUserId)

                      return (
                        <div
                          key={service.id}
                          className={cn(
                            'text-xs rounded-md px-1.5 py-1 truncate font-medium',
                            service.status === 'PUBLISHED' && 'bg-blue-100 text-blue-800',
                            service.status === 'DRAFT' && 'bg-gray-100 text-gray-600',
                            service.status === 'FINALIZED' && 'bg-green-100 text-green-800',
                          )}
                        >
                          <span className="hidden md:inline">
                            {myRoles.length > 0
                              ? `${getShortName(currentUserName)} · ${myRoles[0].roleName}`
                              : format(new Date(service.date), 'h:mm a')}
                          </span>
                          <span className="md:hidden">
                            {myRoles.length > 0 ? myRoles[0].roleName : '●'}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    )
  }

  // Week view
  function renderWeekView() {
    const weekStart = startOfWeek(currentDate)
    const days: Date[] = []
    for (let i = 0; i < 7; i++) {
      days.push(addDays(weekStart, i))
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
        {days.map((day, i) => {
          const dayServices = getServicesForDate(day)
          const today = isToday(day)

          return (
            <div
              key={i}
              className={cn(
                'bg-white rounded-xl border p-3 min-h-[200px] transition-all',
                today && 'ring-2 ring-blue-500 border-blue-200',
              )}
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className={cn(
                    'text-xs font-semibold uppercase tracking-wider',
                    today ? 'text-blue-600' : 'text-gray-400'
                  )}>
                    {format(day, 'EEE')}
                  </p>
                  <p className={cn(
                    'text-2xl font-bold',
                    today ? 'text-blue-600' : 'text-gray-900'
                  )}>
                    {format(day, 'd')}
                  </p>
                </div>
                {today && (
                  <Badge className="bg-blue-600 text-white text-[10px]">Today</Badge>
                )}
              </div>

              {dayServices.length === 0 ? (
                <p className="text-xs text-gray-400 italic">No events</p>
              ) : (
                dayServices.map(service => (
                  <Link key={service.id} href={`/services/${service.id}`}>
                    <div className="space-y-2">
                      <div className={cn(
                        'text-xs px-2 py-1 rounded font-medium',
                        STATUS_COLORS[service.status]
                      )}>
                        {format(new Date(service.date), 'h:mm a')} · {service.status}
                      </div>

                      {service.segments
                        .filter(seg => seg.assignments.some(a => a.userId === currentUserId))
                        .map(seg => {
                          const myAssignment = seg.assignments.find(a => a.userId === currentUserId)
                          if (!myAssignment) return null
                          return (
                            <div
                              key={seg.id}
                              className={cn('rounded-lg border p-2 text-xs', SEGMENT_BG[seg.type] || 'bg-gray-50 border-gray-200')}
                            >
                              <p className="font-semibold text-gray-900">{myAssignment.roleName}</p>
                              <p className="text-gray-500">{seg.title}</p>
                              {myAssignment.arrivalTime && (
                                <p className="text-gray-600 mt-1 flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  Arrive {formatTimeString(myAssignment.arrivalTime)}
                                </p>
                              )}
                            </div>
                          )
                        })}

                      {!service.segments.some(seg => seg.assignments.some(a => a.userId === currentUserId)) && (
                        <div className="rounded-lg border border-gray-200 bg-gray-50 p-2 text-xs">
                          <p className="font-medium text-gray-600">No assignment</p>
                          <p className="text-gray-400">You&apos;re not scheduled</p>
                        </div>
                      )}
                    </div>
                  </Link>
                ))
              )}
            </div>
          )
        })}
      </div>
    )
  }

  // My Schedule / Agenda view
  function renderScheduleView() {
    const now = new Date()
    const upcoming = mySchedule.filter(item => new Date(item.service.date) >= now)
    const past = mySchedule.filter(item => new Date(item.service.date) < now)

    // Group by service date
    const groupedUpcoming: Record<string, typeof mySchedule> = {}
    for (const item of upcoming) {
      const key = item.service.id
      if (!groupedUpcoming[key]) groupedUpcoming[key] = []
      groupedUpcoming[key].push(item)
    }

    const groupedPast: Record<string, typeof mySchedule> = {}
    for (const item of past) {
      const key = item.service.id
      if (!groupedPast[key]) groupedPast[key] = []
      groupedPast[key].push(item)
    }

    function renderServiceGroup(items: typeof mySchedule, serviceId: string) {
      const service = items[0].service
      const serviceDate = new Date(service.date)
      const myAvailability = service.availabilities.find(a => a.userId === currentUserId)
      const isFuture = serviceDate >= now

      // Calculate earliest arrival
      const arrivalTimes = items
        .map(i => i.assignment.arrivalTime)
        .filter(Boolean) as string[]
      const earliestArrival = arrivalTimes.length > 0
        ? arrivalTimes.sort()[0]
        : null

      return (
        <Card key={serviceId} className="overflow-hidden">
          <div className={cn(
            'px-4 py-3 border-b flex items-center justify-between',
            isFuture ? 'bg-blue-50' : 'bg-gray-50'
          )}>
            <div className="flex items-center gap-3">
              <div className={cn(
                'w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0',
                isFuture ? 'bg-blue-600 text-white' : 'bg-gray-300 text-white'
              )}>
                <span className="text-[10px] font-semibold uppercase leading-none">
                  {format(serviceDate, 'MMM')}
                </span>
                <span className="text-lg font-bold leading-none">{format(serviceDate, 'd')}</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900">{format(serviceDate, 'EEEE')}</p>
                <p className="text-xs text-gray-500">
                  {format(serviceDate, 'MMMM d, yyyy')} · {format(serviceDate, 'h:mm a')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {earliestArrival && (
                <div className="text-right hidden md:block">
                  <p className="text-[10px] text-gray-400 uppercase font-semibold">Arrive by</p>
                  <p className="text-sm font-bold text-gray-900">{formatTimeString(earliestArrival)}</p>
                </div>
              )}
              <span className={cn('text-xs px-2.5 py-1 rounded-full font-medium', STATUS_COLORS[service.status])}>
                {service.status}
              </span>
            </div>
          </div>

          <CardContent className="p-0">
            {/* My roles for this service */}
            <div className="divide-y">
              {items.map(({ segment, assignment }, idx) => {
                const Icon = SEGMENT_ICONS[segment.type] || Zap
                const roleColor = ROLE_COLORS[assignment.roleName] || 'text-gray-700 bg-gray-100'

                return (
                  <div key={`${assignment.id}-${idx}`} className="flex items-center gap-3 px-4 py-3">
                    <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center shrink-0', SEGMENT_COLORS[segment.type] || 'bg-gray-500')}>
                      <Icon className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={cn('text-xs font-semibold px-2 py-0.5 rounded-full', roleColor)}>
                          {assignment.roleName}
                        </span>
                        <span className={cn('text-xs px-1.5 py-0.5 rounded-full', STATUS_COLORS[assignment.status])}>
                          {assignment.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{segment.title}</p>
                    </div>
                    <div className="text-right shrink-0">
                      {assignment.arrivalTime && (
                        <p className="text-sm font-semibold text-gray-900">
                          {formatTimeString(assignment.arrivalTime)}
                        </p>
                      )}
                      {segment.startTime && (
                        <p className="text-[10px] text-gray-400">
                          Starts {formatTimeString(segment.startTime)}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Availability RSVP for future services */}
            {isFuture && (
              <div className="px-4 py-3 border-t bg-gray-50">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500 font-medium">Your availability</p>
                  <div className="flex gap-1.5">
                    {(['AVAILABLE', 'TENTATIVE', 'UNAVAILABLE'] as const).map(status => {
                      const isActive = myAvailability?.status === status
                      const icons = { AVAILABLE: CheckCircle2, TENTATIVE: HelpCircle, UNAVAILABLE: XCircle }
                      const colors = {
                        AVAILABLE: isActive ? 'bg-green-600 text-white' : 'text-green-600 hover:bg-green-50',
                        TENTATIVE: isActive ? 'bg-yellow-500 text-white' : 'text-yellow-600 hover:bg-yellow-50',
                        UNAVAILABLE: isActive ? 'bg-red-500 text-white' : 'text-red-500 hover:bg-red-50',
                      }
                      const StatusIcon = icons[status]

                      return (
                        <Button
                          key={status}
                          size="sm"
                          variant="outline"
                          className={cn('h-7 px-2 text-[10px] gap-1 font-medium', colors[status])}
                          disabled={availLoading}
                          onClick={() => handleAvailability(service.id, status)}
                        >
                          <StatusIcon className="h-3 w-3" />
                          {status === 'AVAILABLE' ? 'Yes' : status === 'TENTATIVE' ? 'Maybe' : 'No'}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )
    }

    return (
      <div className="space-y-6">
        {/* Schedule summary card */}
        <Card className="bg-gradient-to-r from-blue-600 to-blue-700 text-white border-0">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm font-medium">My Schedule</p>
                <p className="text-2xl font-bold mt-0.5">{getShortName(currentUserName)}</p>
                <p className="text-blue-200 text-sm mt-1">
                  {upcoming.length} upcoming assignment{upcoming.length !== 1 ? 's' : ''} across{' '}
                  {Object.keys(groupedUpcoming).length} service{Object.keys(groupedUpcoming).length !== 1 ? 's' : ''}
                </p>
              </div>
              {daysUntilNext !== null && nextService && (
                <div className="text-right">
                  <p className="text-4xl font-bold">{daysUntilNext}</p>
                  <p className="text-blue-200 text-sm">days until</p>
                  <p className="text-blue-100 text-xs">{format(new Date(nextService.date), 'MMM d')}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming */}
        {Object.keys(groupedUpcoming).length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Upcoming</h2>
            {Object.entries(groupedUpcoming).map(([serviceId, items]) =>
              renderServiceGroup(items, serviceId)
            )}
          </div>
        )}

        {/* Past */}
        {Object.keys(groupedPast).length > 0 && (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Past</h2>
            {Object.entries(groupedPast).map(([serviceId, items]) =>
              renderServiceGroup(items, serviceId)
            )}
          </div>
        )}

        {mySchedule.length === 0 && (
          <div className="text-center py-16">
            <CalendarIcon className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">No assignments yet</p>
            <p className="text-gray-400 text-sm mt-1">When you&apos;re assigned to a service, it&apos;ll appear here</p>
          </div>
        )}
      </div>
    )
  }

  // Day detail panel (shown when a date is selected in month view)
  function renderDayDetail() {
    if (!selectedDate) return null
    const dayServices = getServicesForDate(selectedDate)

    return (
      <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b bg-gray-50 flex items-center justify-between">
          <div>
            <p className="font-semibold text-gray-900">{format(selectedDate, 'EEEE, MMMM d')}</p>
            <p className="text-xs text-gray-500">
              {dayServices.length} event{dayServices.length !== 1 ? 's' : ''}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setSelectedDate(null)}>
            <XCircle className="h-4 w-4" />
          </Button>
        </div>

        {dayServices.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-400 text-sm">Nothing scheduled</p>
          </div>
        ) : (
          <div className="divide-y">
            {dayServices.map(service => (
              <div key={service.id} className="p-4">
                <Link href={`/services/${service.id}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                        {service.title}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {format(new Date(service.date), 'h:mm a')}
                        {service.notes && ` · ${service.notes}`}
                      </p>
                    </div>
                    <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', STATUS_COLORS[service.status])}>
                      {service.status}
                    </span>
                  </div>
                </Link>

                {/* Timeline of segments */}
                <div className="space-y-2 ml-1">
                  {service.segments.map((segment, idx) => {
                    const Icon = SEGMENT_ICONS[segment.type] || Zap
                    const myAssignment = segment.assignments.find(a => a.userId === currentUserId)

                    return (
                      <div key={segment.id} className="flex gap-3">
                        {/* Timeline line */}
                        <div className="flex flex-col items-center">
                          <div className={cn('w-6 h-6 rounded-full flex items-center justify-center shrink-0', SEGMENT_COLORS[segment.type] || 'bg-gray-400')}>
                            <Icon className="h-3 w-3 text-white" />
                          </div>
                          {idx < service.segments.length - 1 && (
                            <div className="w-0.5 flex-1 bg-gray-200 my-1" />
                          )}
                        </div>

                        <div className={cn('flex-1 pb-3', idx < service.segments.length - 1 && 'border-b border-gray-100')}>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-gray-900">{segment.title}</p>
                            {segment.startTime && (
                              <span className="text-[10px] text-gray-400 font-mono">
                                {formatTimeString(segment.startTime)}
                              </span>
                            )}
                          </div>

                          {segment.assignedGroup && (
                            <p className="text-[10px] text-gray-400 flex items-center gap-1 mt-0.5">
                              <Users className="h-3 w-3" />
                              {segment.assignedGroup.name}
                            </p>
                          )}

                          {/* Show assigned people */}
                          <div className="mt-1.5 space-y-1">
                            {segment.assignments.map(a => {
                              const isMe = a.userId === currentUserId
                              return (
                                <div
                                  key={a.id}
                                  className={cn(
                                    'flex items-center gap-2 text-xs rounded-md px-2 py-1',
                                    isMe ? 'bg-blue-50 border border-blue-200' : 'bg-gray-50'
                                  )}
                                >
                                  <Avatar className="h-5 w-5">
                                    <AvatarFallback className="text-[8px] bg-blue-100 text-blue-700">
                                      {getInitials(a.user?.name ?? '')}
                                    </AvatarFallback>
                                  </Avatar>
                                  <span className={cn('font-medium', isMe ? 'text-blue-700' : 'text-gray-700')}>
                                    {getShortName(a.user?.name ?? '')}
                                  </span>
                                  <span className="text-gray-400">·</span>
                                  <span className="text-gray-600">{a.roleName}</span>
                                  {a.arrivalTime && (
                                    <>
                                      <span className="text-gray-400">·</span>
                                      <span className="text-gray-500">{formatTimeString(a.arrivalTime)}</span>
                                    </>
                                  )}
                                  <span className={cn('ml-auto text-[10px] px-1.5 py-0.5 rounded-full', STATUS_COLORS[a.status])}>
                                    {a.status}
                                  </span>
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  // Navigation
  function handlePrev() {
    if (view === 'month') setCurrentDate(subMonths(currentDate, 1))
    else if (view === 'week') setCurrentDate(subWeeks(currentDate, 1))
  }

  function handleNext() {
    if (view === 'month') setCurrentDate(addMonths(currentDate, 1))
    else if (view === 'week') setCurrentDate(addWeeks(currentDate, 1))
  }

  function handleToday() {
    setCurrentDate(new Date())
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          {daysUntilNext !== null && nextService && (
            <p className="text-sm text-gray-500 mt-0.5">
              {daysUntilNext === 0
                ? 'Service is today!'
                : daysUntilNext === 1
                  ? 'Service is tomorrow'
                  : `${daysUntilNext} days until next service`}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Tabs value={view} onValueChange={(v) => setView(v as 'month' | 'week' | 'schedule')}>
            <TabsList className="h-9">
              <TabsTrigger value="month" className="text-xs px-3">Month</TabsTrigger>
              <TabsTrigger value="week" className="text-xs px-3">Week</TabsTrigger>
              <TabsTrigger value="schedule" className="text-xs px-3">My Schedule</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* Navigation bar for month/week */}
      {view !== 'schedule' && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handlePrev}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleToday}>
              Today
            </Button>
            <Button variant="outline" size="sm" onClick={handleNext}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <h2 className="text-lg font-semibold text-gray-900">
            {view === 'month'
              ? format(currentDate, 'MMMM yyyy')
              : `Week of ${format(startOfWeek(currentDate), 'MMM d')}`}
          </h2>
        </div>
      )}

      {/* Main content */}
      {view === 'month' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            {renderMonthView()}
          </div>
          <div>
            {selectedDate ? renderDayDetail() : (
              <Card className="p-8 text-center">
                <CalendarIcon className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Click a day to see details</p>
              </Card>
            )}
          </div>
        </div>
      )}

      {view === 'week' && renderWeekView()}
      {view === 'schedule' && renderScheduleView()}
    </div>
  )
}
