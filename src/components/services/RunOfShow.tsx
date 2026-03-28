'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SEGMENT_TYPE_LABELS, SEGMENT_TYPE_COLORS, STATUS_COLORS, getInitials, formatTimeString } from '@/lib/utils'
import {
  UserPlus, Check, X, Trash2, ChevronDown, ChevronUp,
  Clock, Users, Package, Music, Mic, Sun, Heart, Sunset, Zap,
  UsersRound,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

interface AssignmentWithUser {
  id: string
  segmentId: string
  userId: string
  roleName: string
  status: string
  notes?: string | null
  arrivalTime?: string | null
  createdAt: string | Date
  updatedAt: string | Date
  user?: { id: string; name: string; email: string; avatarUrl?: string | null; role: string }
}

interface SegmentWithAssignments {
  id: string
  servicePlanId: string
  order: number
  type: string
  title: string
  notes?: string | null
  startTime?: string | null
  duration?: number | null
  assignedGroupId?: string | null
  assignedGroup?: { id: string; name: string; type: string } | null
  assignments: AssignmentWithUser[]
}

interface ServiceWithSegments {
  id: string
  date: string | Date
  title: string
  notes?: string | null
  status: string
  segments: SegmentWithAssignments[]
}

interface TeamPresetData {
  id: string
  name: string
  type: string
  members: { id: string; userId: string; roleName: string; user: { id: string; name: string } }[]
}

interface RunOfShowProps {
  service: ServiceWithSegments
  allUsers: { id: string; name: string; email: string; role: string }[]
  currentUserId: string
  isAdmin: boolean
  serviceId: string
  teamPresets?: TeamPresetData[]
  groups?: { id: string; name: string; type: string; members: { userId: string; user: { id: string; name: string } }[] }[]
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

export function RunOfShow({ service, allUsers, currentUserId, isAdmin, serviceId, teamPresets = [], groups = [] }: RunOfShowProps) {
  const router = useRouter()
  const { toast } = useToast()

  const [assigningSegment, setAssigningSegment] = useState<string | null>(null)
  const [assignMode, setAssignMode] = useState<'individual' | 'team'>('individual')
  const [roleName, setRoleName] = useState('')
  const [selectedUser, setSelectedUser] = useState('')
  const [selectedPreset, setSelectedPreset] = useState('')
  const [arrivalTime, setArrivalTime] = useState('')
  const [assignLoading, setAssignLoading] = useState(false)
  const [expandedSegments, setExpandedSegments] = useState<Set<string>>(
    new Set(service.segments.map(s => s.id))
  )

  function toggleSegment(segmentId: string) {
    setExpandedSegments(prev => {
      const next = new Set(prev)
      if (next.has(segmentId)) next.delete(segmentId)
      else next.add(segmentId)
      return next
    })
  }

  async function handleAssign() {
    if (!assigningSegment) return

    if (assignMode === 'team' && selectedPreset) {
      // Assign entire team preset
      setAssignLoading(true)
      try {
        const res = await fetch(
          `/api/services/${serviceId}/segments/${assigningSegment}/assign-team`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ presetId: selectedPreset, arrivalTime: arrivalTime || undefined }),
          }
        )
        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.error ?? 'Failed')
        }
        toast({ title: 'Team assigned', description: 'All team members have been assigned' })
        closeDialog()
        router.refresh()
      } catch (e: unknown) {
        toast({ title: 'Error', description: e instanceof Error ? e.message : 'Failed', variant: 'destructive' })
      } finally {
        setAssignLoading(false)
      }
    } else if (assignMode === 'individual' && selectedUser && roleName) {
      setAssignLoading(true)
      try {
        const res = await fetch(
          `/api/services/${serviceId}/segments/${assigningSegment}/assignments`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: selectedUser, roleName, arrivalTime: arrivalTime || undefined }),
          }
        )
        if (!res.ok) {
          const err = await res.json()
          throw new Error(err.error ?? 'Failed')
        }
        toast({ title: 'Person assigned', description: `${roleName} assigned successfully` })
        closeDialog()
        router.refresh()
      } catch (e: unknown) {
        toast({ title: 'Error', description: e instanceof Error ? e.message : 'Failed to assign', variant: 'destructive' })
      } finally {
        setAssignLoading(false)
      }
    }
  }

  function closeDialog() {
    setAssigningSegment(null)
    setRoleName('')
    setSelectedUser('')
    setSelectedPreset('')
    setArrivalTime('')
    setAssignMode('individual')
  }

  async function handleStatusChange(assignmentId: string, status: string) {
    const res = await fetch(`/api/assignments/${assignmentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    if (res.ok) {
      toast({ title: status === 'ACCEPTED' ? 'Assignment accepted' : 'Assignment declined' })
      router.refresh()
    }
  }

  async function handleRemoveAssignment(assignmentId: string) {
    const res = await fetch(`/api/assignments/${assignmentId}`, { method: 'DELETE' })
    if (res.ok) {
      toast({ title: 'Assignment removed' })
      router.refresh()
    }
  }

  // Group segments into phases
  const setupSegments = service.segments.filter(s => s.type === 'SETUP')
  const serviceSegments = service.segments.filter(s => !['SETUP', 'TEARDOWN'].includes(s.type))
  const teardownSegments = service.segments.filter(s => s.type === 'TEARDOWN')

  function renderSegment(segment: SegmentWithAssignments, index: number, phase: string) {
    const expanded = expandedSegments.has(segment.id)
    const Icon = SEGMENT_ICONS[segment.type] || Zap
    const segColor = SEGMENT_TYPE_COLORS[segment.type] || 'bg-gray-100 text-gray-800'
    const acceptedCount = segment.assignments.filter(a => a.status === 'ACCEPTED').length
    const pendingCount = segment.assignments.filter(a => a.status === 'PENDING').length
    const declinedCount = segment.assignments.filter(a => a.status === 'DECLINED').length

    return (
      <Card key={segment.id} className="overflow-hidden">
        <button
          className="w-full text-left"
          onClick={() => toggleSegment(segment.id)}
        >
          <div className="flex items-center gap-3 p-4">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              segment.type === 'SETUP' || segment.type === 'TEARDOWN'
                ? 'bg-orange-100 border border-orange-200'
                : 'bg-blue-50 border border-blue-100'
            }`}>
              <Icon className={`h-4 w-4 ${
                segment.type === 'SETUP' || segment.type === 'TEARDOWN'
                  ? 'text-orange-600'
                  : 'text-blue-600'
              }`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-gray-900">{segment.title}</p>
                {segment.startTime && (
                  <span className="text-xs text-gray-400 font-mono">
                    {formatTimeString(segment.startTime)}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${segColor}`}>
                  {SEGMENT_TYPE_LABELS[segment.type]}
                </span>
                {segment.duration && (
                  <span className="text-[10px] text-gray-400">{segment.duration} min</span>
                )}
                {segment.assignedGroup && (
                  <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                    <Users className="h-3 w-3" />
                    {segment.assignedGroup.name}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {/* Assignment counts */}
              <div className="hidden md:flex items-center gap-1.5">
                {acceptedCount > 0 && (
                  <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">
                    {acceptedCount} confirmed
                  </span>
                )}
                {pendingCount > 0 && (
                  <span className="text-[10px] bg-yellow-100 text-yellow-700 px-1.5 py-0.5 rounded-full">
                    {pendingCount} pending
                  </span>
                )}
                {declinedCount > 0 && (
                  <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full">
                    {declinedCount} declined
                  </span>
                )}
              </div>
              {/* Mobile: just show total */}
              <span className="md:hidden text-xs text-gray-400">{segment.assignments.length}</span>
              {expanded ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
            </div>
          </div>
        </button>

        {expanded && (
          <div className="px-4 pb-4 border-t bg-gray-50">
            {segment.notes && (
              <p className="text-sm text-gray-600 italic pt-3 pb-2">{segment.notes}</p>
            )}

            <div className="space-y-2 pt-3">
              {segment.assignments.length === 0 && (
                <p className="text-sm text-gray-400 py-2">No one assigned yet</p>
              )}

              {segment.assignments.map((assignment) => {
                const isMe = assignment.userId === currentUserId
                const canRespond = isMe && assignment.status === 'PENDING'

                return (
                  <div
                    key={assignment.id}
                    className={`flex items-center justify-between gap-3 rounded-md px-3 py-2.5 border ${
                      isMe ? 'bg-blue-50 border-blue-200' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar className="h-7 w-7 shrink-0">
                        <AvatarFallback className="text-xs bg-blue-100 text-blue-700">
                          {getInitials(assignment.user?.name ?? '')}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {assignment.user?.name}
                          {isMe && <span className="text-gray-400 font-normal"> (you)</span>}
                        </p>
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-gray-500 truncate">{assignment.roleName}</p>
                          {assignment.arrivalTime && (
                            <span className="text-[10px] text-gray-400 flex items-center gap-0.5">
                              <Clock className="h-3 w-3" />
                              {formatTimeString(assignment.arrivalTime)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[assignment.status]}`}
                      >
                        {assignment.status}
                      </span>
                      {canRespond && (
                        <>
                          <Button
                            size="sm"
                            className="h-7 px-2 text-xs bg-green-600 hover:bg-green-700"
                            onClick={() => handleStatusChange(assignment.id, 'ACCEPTED')}
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs border-red-200 text-red-600 hover:bg-red-50"
                            onClick={() => handleStatusChange(assignment.id, 'DECLINED')}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </>
                      )}
                      {isAdmin && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-7 px-1.5 text-gray-400 hover:text-red-500"
                          onClick={() => handleRemoveAssignment(assignment.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            {isAdmin && (
              <div className="flex gap-2 mt-3">
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 text-xs"
                  onClick={() => {
                    setAssigningSegment(segment.id)
                    setAssignMode('individual')
                    setRoleName('')
                    setSelectedUser('')
                    setArrivalTime(segment.startTime || '')
                  }}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Add Person
                </Button>
                {teamPresets.length > 0 && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 text-xs"
                    onClick={() => {
                      setAssigningSegment(segment.id)
                      setAssignMode('team')
                      setSelectedPreset('')
                      setArrivalTime(segment.startTime || '')
                    }}
                  >
                    <UsersRound className="h-3.5 w-3.5" />
                    Add Team
                  </Button>
                )}
              </div>
            )}
          </div>
        )}
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Setup Phase */}
      {setupSegments.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-orange-500 flex items-center justify-center">
              <Package className="h-3.5 w-3.5 text-white" />
            </div>
            <h2 className="text-sm font-semibold text-orange-700 uppercase tracking-wider">Setup</h2>
            <div className="flex-1 h-px bg-orange-200" />
          </div>
          {setupSegments.map((seg, i) => renderSegment(seg, i, 'setup'))}
        </div>
      )}

      {/* Service Phase */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-blue-500 flex items-center justify-center">
            <Sun className="h-3.5 w-3.5 text-white" />
          </div>
          <h2 className="text-sm font-semibold text-blue-700 uppercase tracking-wider">Run of Show</h2>
          <div className="flex-1 h-px bg-blue-200" />
        </div>
        {serviceSegments.map((seg, i) => renderSegment(seg, i, 'service'))}
      </div>

      {/* Teardown Phase */}
      {teardownSegments.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-orange-400 flex items-center justify-center">
              <Package className="h-3.5 w-3.5 text-white" />
            </div>
            <h2 className="text-sm font-semibold text-orange-600 uppercase tracking-wider">Teardown</h2>
            <div className="flex-1 h-px bg-orange-200" />
          </div>
          {teardownSegments.map((seg, i) => renderSegment(seg, i, 'teardown'))}
        </div>
      )}

      {/* Assign dialog */}
      <Dialog open={!!assigningSegment} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {assignMode === 'team' ? 'Assign Team' : 'Assign a Person'}
            </DialogTitle>
          </DialogHeader>

          {/* Mode toggle */}
          <div className="flex gap-2 border-b pb-3">
            <Button
              size="sm"
              variant={assignMode === 'individual' ? 'default' : 'outline'}
              className="text-xs gap-1.5"
              onClick={() => setAssignMode('individual')}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Individual
            </Button>
            {teamPresets.length > 0 && (
              <Button
                size="sm"
                variant={assignMode === 'team' ? 'default' : 'outline'}
                className="text-xs gap-1.5"
                onClick={() => setAssignMode('team')}
              >
                <UsersRound className="h-3.5 w-3.5" />
                Preset Team
              </Button>
            )}
          </div>

          <div className="space-y-4">
            {assignMode === 'individual' ? (
              <>
                <div className="space-y-2">
                  <Label>Person</Label>
                  <Select value={selectedUser} onValueChange={setSelectedUser}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a person..." />
                    </SelectTrigger>
                    <SelectContent>
                      {allUsers.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Role / Responsibility</Label>
                  <Input
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    placeholder="e.g. Worship Leader, Speaker, Drummer..."
                  />
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <Label>Team Preset</Label>
                <Select value={selectedPreset} onValueChange={setSelectedPreset}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a team..." />
                  </SelectTrigger>
                  <SelectContent>
                    {teamPresets.map((preset) => (
                      <SelectItem key={preset.id} value={preset.id}>
                        {preset.name} ({preset.members.length} members)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedPreset && (
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg border space-y-1.5">
                    <p className="text-xs font-semibold text-gray-500 uppercase">Team Members</p>
                    {teamPresets
                      .find(p => p.id === selectedPreset)
                      ?.members.map(m => (
                        <div key={m.id} className="flex items-center gap-2 text-sm">
                          <Avatar className="h-5 w-5">
                            <AvatarFallback className="text-[8px] bg-blue-100 text-blue-700">
                              {getInitials(m.user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-gray-700">{m.user.name}</span>
                          <span className="text-gray-400">·</span>
                          <span className="text-gray-500 text-xs">{m.roleName}</span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label>Arrival Time (optional)</Label>
              <Input
                type="time"
                value={arrivalTime}
                onChange={(e) => setArrivalTime(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={closeDialog}>Cancel</Button>
            <Button
              onClick={handleAssign}
              disabled={
                assignLoading ||
                (assignMode === 'individual' && (!selectedUser || !roleName)) ||
                (assignMode === 'team' && !selectedPreset)
              }
            >
              {assignLoading ? 'Assigning...' : assignMode === 'team' ? 'Assign Team' : 'Assign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
