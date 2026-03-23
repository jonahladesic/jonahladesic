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
import { SEGMENT_TYPE_LABELS, STATUS_COLORS, getInitials } from '@/lib/utils'
import { UserPlus, Check, X, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
interface AssignmentWithUser {
  id: string
  segmentId: string
  userId: string
  roleName: string
  status: string
  notes?: string | null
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

interface RunOfShowProps {
  service: ServiceWithSegments
  allUsers: { id: string; name: string; email: string; role: string }[]
  currentUserId: string
  isAdmin: boolean
  serviceId: string
}

export function RunOfShow({ service, allUsers, currentUserId, isAdmin, serviceId }: RunOfShowProps) {
  const router = useRouter()
  const { toast } = useToast()

  const [assigningSegment, setAssigningSegment] = useState<string | null>(null)
  const [roleName, setRoleName] = useState('')
  const [selectedUser, setSelectedUser] = useState('')
  const [assignLoading, setAssignLoading] = useState(false)
  const [expandedSegments, setExpandedSegments] = useState<Set<string>>(new Set(service.segments.map(s => s.id)))

  function toggleSegment(segmentId: string) {
    setExpandedSegments(prev => {
      const next = new Set(prev)
      if (next.has(segmentId)) next.delete(segmentId)
      else next.add(segmentId)
      return next
    })
  }

  async function handleAssign() {
    if (!selectedUser || !roleName || !assigningSegment) return
    setAssignLoading(true)
    try {
      const res = await fetch(
        `/api/services/${serviceId}/segments/${assigningSegment}/assignments`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: selectedUser, roleName }),
        }
      )
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error ?? 'Failed')
      }
      toast({ title: 'Person assigned', description: `${roleName} assigned successfully` })
      setAssigningSegment(null)
      setRoleName('')
      setSelectedUser('')
      router.refresh()
    } catch (e: unknown) {
      toast({ title: 'Error', description: e instanceof Error ? e.message : 'Failed to assign', variant: 'destructive' })
    } finally {
      setAssignLoading(false)
    }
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

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Run of Show</h2>

      {service.segments.map((segment, index) => {
        const expanded = expandedSegments.has(segment.id)
        return (
          <Card key={segment.id} className="overflow-hidden">
            <button
              className="w-full text-left"
              onClick={() => toggleSegment(segment.id)}
            >
              <div className="flex items-center gap-3 p-4">
                <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-blue-600">{index + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{segment.title}</p>
                  <p className="text-xs text-gray-500">
                    {SEGMENT_TYPE_LABELS[segment.type]} &middot; {segment.assignments.length} assigned
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {segment.assignments.some(a => a.status === 'PENDING') && (
                    <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                      {segment.assignments.filter(a => a.status === 'PENDING').length} pending
                    </span>
                  )}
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
                        className="flex items-center justify-between gap-3 bg-white rounded-md px-3 py-2.5 border"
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
                            <p className="text-xs text-gray-500 truncate">{assignment.roleName}</p>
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
                  <Button
                    size="sm"
                    variant="outline"
                    className="mt-3 gap-1.5 text-xs"
                    onClick={() => {
                      setAssigningSegment(segment.id)
                      setRoleName('')
                      setSelectedUser('')
                    }}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    Assign person
                  </Button>
                )}
              </div>
            )}
          </Card>
        )
      })}

      {/* Assign dialog */}
      <Dialog open={!!assigningSegment} onOpenChange={(open) => !open && setAssigningSegment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign a Person</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAssigningSegment(null)}>Cancel</Button>
            <Button onClick={handleAssign} disabled={assignLoading || !selectedUser || !roleName}>
              {assignLoading ? 'Assigning...' : 'Assign'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
