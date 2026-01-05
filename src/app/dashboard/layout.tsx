import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Fetch vendor profile
    const { data: vendorProfile } = await supabase
        .from('vendor_profiles')
        .select('name, logo')
        .eq('user_id', user.id)
        .single()

    return (
        <div className="flex min-h-screen bg-gradient-to-tr from-[var(--champagne-50)] via-white to-white">
            <Sidebar
                vendorName={vendorProfile?.name || undefined}
                vendorLogo={vendorProfile?.logo || undefined}
            />
            <main className="flex-1 overflow-y-auto">
                <div className="p-4 md:p-8">
                    {children}
                </div>
            </main>
        </div>
    )
}
