import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, isToday, isThisWeek } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date
  return format(d, 'EEEE, MMMM d, yyyy')
}

export function formatShortDate(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date
  return format(d, 'MMM d')
}

export function formatTime(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date
  return format(d, 'h:mm a')
}

export function formatRelative(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date
  if (isToday(d)) return `Today at ${format(d, 'h:mm a')}`
  if (isThisWeek(d)) return format(d, 'EEEE')
  return format(d, 'MMM d')
}

export function formatMessageTime(date: Date | string) {
  const d = typeof date === 'string' ? new Date(date) : date
  return formatDistanceToNow(d, { addSuffix: true })
}

export function formatTimeString(time: string | null | undefined): string {
  if (!time) return ''
  const [hours, minutes] = time.split(':').map(Number)
  const ampm = hours >= 12 ? 'PM' : 'AM'
  const displayHour = hours % 12 || 12
  return `${displayHour}:${minutes.toString().padStart(2, '0')} ${ampm}`
}

export function getShortName(fullName: string): string {
  const parts = fullName.split(' ')
  if (parts.length >= 2) return `${parts[0]} ${parts[1][0]}.`
  return parts[0]
}

export const GROUP_TYPE_LABELS: Record<string, string> = {
  WORSHIP: 'Worship',
  PRAYER: 'Prayer',
  SETUP: 'Setup',
  HOSPITALITY: 'Hospitality',
  SOUND: 'Sound & Tech',
  CAPTURE: 'Capture',
  KIDS: 'Kids',
  CUSTOM: 'Other',
}

export const SEGMENT_TYPE_LABELS: Record<string, string> = {
  SETUP: 'Setup',
  WORSHIP_OPENING: 'Opening Worship',
  COMMUNITY_UPDATES: 'Community Updates',
  SERMON: 'Sermon',
  WORSHIP_COMMUNION: 'Worship & Communion',
  CLOSE: 'Close',
  TEARDOWN: 'Teardown',
  CUSTOM: 'Custom',
}

export const SEGMENT_TYPE_COLORS: Record<string, string> = {
  SETUP: 'bg-orange-100 text-orange-800 border-orange-200',
  WORSHIP_OPENING: 'bg-purple-100 text-purple-800 border-purple-200',
  COMMUNITY_UPDATES: 'bg-blue-100 text-blue-800 border-blue-200',
  SERMON: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  WORSHIP_COMMUNION: 'bg-purple-100 text-purple-800 border-purple-200',
  CLOSE: 'bg-gray-100 text-gray-800 border-gray-200',
  TEARDOWN: 'bg-orange-100 text-orange-800 border-orange-200',
  CUSTOM: 'bg-indigo-100 text-indigo-800 border-indigo-200',
}

export const TEAM_PRESET_TYPE_LABELS: Record<string, string> = {
  SETUP_LEAD: 'Setup Lead',
  SETUP_TEAM: 'Setup Team',
  WORSHIP_TEAM: 'Worship Team',
  HOSPITALITY_TEAM: 'Hospitality Team',
  CUSTOM: 'Custom',
}

export const STATUS_COLORS: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  ACCEPTED: 'bg-green-100 text-green-800',
  DECLINED: 'bg-red-100 text-red-800',
  DRAFT: 'bg-gray-100 text-gray-700',
  PUBLISHED: 'bg-blue-100 text-blue-800',
  FINALIZED: 'bg-green-100 text-green-800',
  AVAILABLE: 'bg-green-100 text-green-800',
  TENTATIVE: 'bg-yellow-100 text-yellow-800',
  UNAVAILABLE: 'bg-red-100 text-red-800',
}

export const GROUP_TYPE_COLORS: Record<string, string> = {
  WORSHIP: 'bg-purple-100 text-purple-800',
  PRAYER: 'bg-blue-100 text-blue-800',
  SETUP: 'bg-orange-100 text-orange-800',
  HOSPITALITY: 'bg-pink-100 text-pink-800',
  SOUND: 'bg-yellow-100 text-yellow-800',
  CAPTURE: 'bg-indigo-100 text-indigo-800',
  KIDS: 'bg-green-100 text-green-800',
  CUSTOM: 'bg-gray-100 text-gray-800',
}

export function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}
