'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
    LayoutDashboard,
    Users,
    UserCog,
    LogOut,
    Shield
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
    { id: 'vendors', label: 'Vendors', icon: UserCog, href: '/admin/vendors' },
    { id: 'clients', label: 'All Clients', icon: Users, href: '/admin/clients' },
]

export function AdminSidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const supabase = createClient()

    async function handleSignOut() {
        await supabase.auth.signOut()
        router.push('/login')
        router.refresh()
    }

    return (
        <aside className="w-64 bg-gray-800 border-r border-gray-700 hidden md:flex flex-col justify-between h-screen sticky top-0">
            <div>
                {/* Header */}
                <div className="p-6 border-b border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
                            <Shield size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="font-bold text-white text-sm">Admin Panel</p>
                            <p className="text-xs text-gray-400">WCM Management</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="px-4 py-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href ||
                            (item.href !== '/admin' && pathname.startsWith(item.href))

                        return (
                            <Link
                                key={item.id}
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium',
                                    isActive
                                        ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-md'
                                        : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                                )}
                            >
                                <item.icon size={20} />
                                <span>{item.label}</span>
                            </Link>
                        )
                    })}
                </nav>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-700">
                <Link
                    href="/dashboard"
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-amber-400 hover:bg-gray-700 transition-all mb-2"
                >
                    <LayoutDashboard size={20} />
                    <span>Vendor Dashboard</span>
                </Link>

                <button
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-900/20 transition-all"
                >
                    <LogOut size={20} />
                    <span>Keluar</span>
                </button>
            </div>
        </aside>
    )
}
