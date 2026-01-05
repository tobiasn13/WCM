import { createClient } from '@/lib/supabase/server'
import { QuotationsPageClient } from './quotations-page-client'

export default async function QuotationsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    const { data: quotations } = await supabase
        .from('quotations')
        .select(`*, quotation_items (*)`)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    const { data: packages } = await supabase
        .from('packages')
        .select('*')
        .eq('user_id', user.id)

    const { data: vendorProfile } = await supabase
        .from('vendor_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

    return <QuotationsPageClient
        quotations={quotations || []}
        packages={packages || []}
        vendorProfile={vendorProfile}
    />
}
