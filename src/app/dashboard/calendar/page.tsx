import { createClient } from '@/lib/supabase/server'
import { CalendarPageClient } from './calendar-page-client'

export default async function CalendarPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    const { data: clients } = await supabase
        .from('clients')
        .select('id, name, date, time, location, category, package_price')
        .eq('user_id', user.id)
        .order('date', { ascending: true })

    return <CalendarPageClient clients={clients || []} />
}
