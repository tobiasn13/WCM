import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ClientDetailClient } from './client-detail-client'

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const supabase = await createClient()

    const { data: client } = await supabase
        .from('clients')
        .select(`
      *,
      payments (*),
      client_items (*),
      client_todos (*),
      client_notes (*)
    `)
        .eq('id', id)
        .single()

    if (!client) {
        notFound()
    }

    // Fetch packages for import feature
    const { data: { user } } = await supabase.auth.getUser()
    const { data: packages } = await supabase
        .from('packages')
        .select('*')
        .eq('user_id', user?.id)

    // Fetch vendor profile
    const { data: vendorProfile } = await supabase
        .from('vendor_profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single()

    return (
        <ClientDetailClient
            client={client}
            packages={packages || []}
            vendorProfile={vendorProfile}
        />
    )
}
