import { createClient } from '@/lib/supabase/server'
import { PricelistPageClient } from './pricelist-page-client'

export default async function PricelistPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    const { data: packages } = await supabase
        .from('packages')
        .select('*')
        .eq('user_id', user.id)
        .order('category', { ascending: true })

    return <PricelistPageClient packages={packages || []} />
}
