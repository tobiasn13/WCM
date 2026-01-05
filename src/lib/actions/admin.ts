'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function isAdmin() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return false

    const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

    return profile?.role === 'ADMIN'
}

export async function getAllVendors() {
    const supabase = await createClient()

    const { data } = await supabase
        .from('profiles')
        .select(`
      *,
      vendor_profiles (name, logo)
    `)
        .eq('role', 'VENDOR')
        .order('created_at', { ascending: false })

    return data || []
}

export async function getAllClients() {
    const supabase = await createClient()

    const { data } = await supabase
        .from('clients')
        .select(`
      *,
      profiles:user_id (
        email,
        vendor_profiles (name)
      )
    `)
        .order('date', { ascending: false })

    return data || []
}

export async function getAdminStats() {
    const supabase = await createClient()

    const { count: vendorCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'VENDOR')

    const { count: clientCount } = await supabase
        .from('clients')
        .select('*', { count: 'exact', head: true })

    const { count: quotationCount } = await supabase
        .from('quotations')
        .select('*', { count: 'exact', head: true })

    return {
        vendors: vendorCount || 0,
        clients: clientCount || 0,
        quotations: quotationCount || 0,
    }
}

export async function createVendorAccount(email: string, password: string) {
    const supabase = await createClient()

    // Note: This requires admin/service role key to create users
    // For now, we'll just return an error message
    // In production, you'd use supabase.auth.admin.createUser()

    return {
        error: 'Fitur ini memerlukan setup service role key. Vendor dapat mendaftar sendiri melalui halaman signup.'
    }
}

export async function deleteVendor(userId: string) {
    const supabase = await createClient()

    // Delete from profiles (cascades to vendor_profiles, clients, etc.)
    const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/admin/vendors')
    return { success: true }
}

export async function setUserAsAdmin(userId: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('profiles')
        .update({ role: 'ADMIN' })
        .eq('id', userId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/admin/vendors')
    return { success: true }
}
