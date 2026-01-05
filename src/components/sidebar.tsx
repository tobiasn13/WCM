'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
    LayoutDashboard,
    Users,
    ClipboardList,
    Tag,
    Calendar,
    FileBarChart,
    Settings,
    LogOut,
    Contact
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

interface SidebarProps {
    vendorName?: string
    vendorLogo?: string
}

const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
    { id: 'clients', label: 'Clients', icon: Users, href: '/dashboard/clients' },
    { id: 'quotations', label: 'Quotations', icon: ClipboardList, href: '/dashboard/quotations' },
    { id: 'pricelist', label: 'Pricelist', icon: Tag, href: '/dashboard/pricelist' },
    { id: 'calendar', label: 'Schedule', icon: Calendar, href: '/dashboard/calendar' },
    { id: 'reports', label: 'Financial Report', icon: FileBarChart, href: '/dashboard/reports' },
    { id: 'profile', label: 'Profile', icon: Settings, href: '/dashboard/profile' },
]

export function Sidebar({ vendorName, vendorLogo }: SidebarProps) {
    const pathname = usePathname()
    const router = useRouter()
    const supabase = createClient()

    async function handleSignOut() {
        await supabase.auth.signOut()
        router.push('/login')
        router.refresh()
    }

    return (
        <aside className="w-64 sidebar-elegant hidden md:flex flex-col justify-between h-screen sticky top-0">
            <div>
                {/* Header */}
                <div className="p-6 border-b border-[var(--sidebar-border)]">
                    <div className="flex items-center gap-3">
                        <Avatar className="h-16 w-16 border border-amber-200/50 shadow-sm">
                            <AvatarImage src={vendorLogo || ''} alt={vendorName || 'Vendor'} />
                            <AvatarFallback className="bg-[var(--champagne-100)] text-[var(--champagne-800)] font-bold text-xl">
                                {vendorName ? vendorName.charAt(0).toUpperCase() : 'V'}
                            </AvatarFallback>
                        </Avatar>
                        <div className="overflow-hidden">
                            <p className="font-bold gradient-text truncate text-lg">
                                {vendorName || 'Vendor Name'}
                            </p>
                            <p className="text-xs text-gray-500">Vendor</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="px-4 py-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href ||
                            (item.href !== '/dashboard' && pathname.startsWith(item.href))

                        return (
                            <Link
                                key={item.id}
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium',
                                    isActive
                                        ? 'nav-active'
                                        : 'text-gray-600 hover:bg-white/40 hover:text-[var(--primary)]'
                                )}
                            >
                                <item.icon size={20} className={isActive ? 'text-white' : 'opacity-70'} />
                                <span>{item.label}</span>
                            </Link>
                        )
                    })}
                </nav>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-[var(--sidebar-border)]">
                <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50/50 hover:text-red-600 transition-all"
                >
                    <LogOut size={20} />
                    <span>Sign Out</span>
                </button>

                <div className="mt-4 pt-4 border-t border-[var(--sidebar-border)]">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="bg-[var(--champagne-gradient-accent)] p-1.5 rounded-lg text-white shadow-sm">
                            <Contact size={14} />
                        </div>
                        <span className="font-bold text-xs text-[var(--champagne-900)]">WCM</span>
                    </div>
                    <p className="text-[10px] text-gray-400 leading-tight">
                        by PT Langkah Anak Negeri (PLAN)<br />2025
                    </p>
                </div>
            </div>
        </aside>
    )
}
