import { createClient } from '@/lib/supabase/server'
import { ReportsPageClient } from './reports-page-client'

export default async function ReportsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    const { data: clients } = await supabase
        .from('clients')
        .select(`
      *,
      payments (amount, date),
      cost_structures (name, fee)
    `)
        .eq('user_id', user.id)
        .order('date', { ascending: true })

    const { data: vendorProfile } = await supabase
        .from('vendor_profiles')
        .select('name')
        .eq('user_id', user.id)
        .single()

    return (
        <ReportsPageClient
            clients={clients || []}
            vendorName={vendorProfile?.name || 'Vendor'}
        />
    )
}
