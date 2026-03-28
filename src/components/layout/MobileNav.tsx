'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Calendar, Users, CheckSquare, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useNotifications } from '@/hooks/useNotifications'

const navItems = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/services', label: 'Services', icon: CheckSquare },
  { href: '/groups', label: 'Groups', icon: Users },
  { href: '/notifications', label: 'Alerts', icon: Bell },
]

export function MobileNav() {
  const pathname = usePathname()
  const { unreadCount } = useNotifications()

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t z-20 safe-area-inset-bottom">
      <div className="flex">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = pathname.startsWith(item.href)
          const isNotif = item.href === '/notifications'
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex-1 flex flex-col items-center py-2 gap-0.5 text-xs transition-colors relative',
                active ? 'text-blue-600' : 'text-gray-500'
              )}
            >
              <div className="relative">
                <Icon className="h-5 w-5" />
                {isNotif && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-3.5 h-3.5 flex items-center justify-center">
                    {unreadCount > 9 ? '9' : unreadCount}
                  </span>
                )}
              </div>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
