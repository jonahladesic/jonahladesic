export type Role = 'ADMIN' | 'LEADER' | 'MEMBER'
export type GroupType = 'WORSHIP' | 'PRAYER' | 'SETUP' | 'HOSPITALITY' | 'SOUND' | 'CAPTURE' | 'KIDS' | 'CUSTOM'
export type AssignmentStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED'
export type ServiceStatus = 'DRAFT' | 'PUBLISHED' | 'FINALIZED'
export type SegmentType = 'WORSHIP_OPENING' | 'COMMUNITY_UPDATES' | 'SERMON' | 'WORSHIP_COMMUNION' | 'CLOSE' | 'CUSTOM'
export type NotificationType = 'ASSIGNMENT_REQUEST' | 'REMINDER_EVENING' | 'REMINDER_MORNING' | 'NEW_MESSAGE'

export interface User {
  id: string
  name: string
  email: string
  phone?: string | null
  role: Role
  avatarUrl?: string | null
  createdAt: string
  updatedAt: string
}

export interface Group {
  id: string
  name: string
  type: GroupType
  leaderId: string
  leader?: User
  createdAt: string
  members?: GroupMember[]
  _count?: { members: number; messages: number }
}

export interface GroupMember {
  userId: string
  groupId: string
  user?: User
}

export interface ServicePlan {
  id: string
  date: string
  title: string
  notes?: string | null
  status: ServiceStatus
  createdAt: string
  updatedAt: string
  segments?: ServiceSegment[]
}

export interface ServiceSegment {
  id: string
  servicePlanId: string
  order: number
  type: SegmentType
  title: string
  notes?: string | null
  assignments?: Assignment[]
}

export interface Assignment {
  id: string
  segmentId: string
  userId: string
  user?: User
  roleName: string
  status: AssignmentStatus
  notes?: string | null
  createdAt: string
  segment?: ServiceSegment & { servicePlan?: ServicePlan }
}

export interface Message {
  id: string
  groupId: string
  userId: string
  user?: User
  content: string
  isAnnouncement: boolean
  createdAt: string
}

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  body: string
  read: boolean
  link?: string | null
  createdAt: string
}
