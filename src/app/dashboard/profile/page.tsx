import { createClient } from '@/lib/supabase/server'
import { ProfilePageClient } from './profile-page-client'

export default async function ProfilePage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    const { data: vendorProfile } = await supabase
        .from('vendor_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single()

    const { data: profile } = await supabase
        .from('profiles')
        .select('email')
        .eq('id', user.id)
        .single()

    return (
        <ProfilePageClient
            vendorProfile={vendorProfile}
            email={profile?.email || user.email || ''}
        />
    )
}
