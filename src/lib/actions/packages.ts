'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { EventCategory } from '@/lib/types'

export async function getPackages() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return []

    const { data } = await supabase
        .from('packages')
        .select('*')
        .eq('user_id', user.id)
        .order('category', { ascending: true })

    return data || []
}

export async function createPackage(input: {
    name: string
    price: number
    description?: string
    category?: EventCategory
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Not authenticated' }

    const { error } = await supabase
        .from('packages')
        .insert({
            user_id: user.id,
            name: input.name,
            price: input.price,
            description: input.description || null,
            category: input.category || 'Wedding',
        })

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/pricelist')
    return { success: true }
}

export async function updatePackage(id: string, data: Partial<{
    name: string
    price: number
    description: string
    category: EventCategory
}>) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('packages')
        .update(data)
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/pricelist')
    return { success: true }
}

export async function deletePackage(id: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('packages')
        .delete()
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/pricelist')
    return { success: true }
}
