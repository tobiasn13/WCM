import { createClient } from '@/lib/supabase/server'
import { ClientsPageClient } from './clients-page-client'

export const dynamic = 'force-dynamic'

export default async function ClientsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    const { data: clients } = await supabase
        .from('clients')
        .select(`
      *,
      payments (amount)
    `)
        .eq('user_id', user.id)
        .order('date', { ascending: true })

    return <ClientsPageClient initialClients={clients || []} />
}
