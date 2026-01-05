'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getQuotations() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return []

    const { data } = await supabase
        .from('quotations')
        .select(`
      *,
      quotation_items (*)
    `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    return data || []
}

export async function getQuotation(id: string) {
    const supabase = await createClient()

    const { data } = await supabase
        .from('quotations')
        .select(`
      *,
      quotation_items (*)
    `)
        .eq('id', id)
        .single()

    return data
}

export async function createQuotation(input: {
    client_name: string
    phone?: string
    event_date?: string
    event_time?: string
    location?: string
    category?: string // Allow string to match EventCategory
    items: { name: string; price: number; qty: number; discount?: number }[]
}) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Not authenticated' }

    // Calculate total
    const total_amount = input.items.reduce((acc, item) => {
        const itemTotal = item.price * item.qty
        const discount = item.discount || 0
        return acc + (itemTotal - discount)
    }, 0)

    // Create quotation
    const { data: quotation, error: quotationError } = await supabase
        .from('quotations')
        .insert({
            user_id: user.id,
            client_name: input.client_name,
            phone: input.phone || null,
            event_date: input.event_date || null,
            event_time: input.event_time || null,
            location: input.location || null,
            category: input.category || 'Wedding',
            total_amount,
        })
        .select()
        .single()

    if (quotationError) {
        return { error: quotationError.message }
    }

    // Create quotation items
    if (input.items.length > 0) {
        const { error: itemsError } = await supabase
            .from('quotation_items')
            .insert(
                input.items.map(item => ({
                    quotation_id: quotation.id,
                    name: item.name,
                    price: item.price,
                    qty: item.qty,
                    discount: item.discount || 0,
                }))
            )

        if (itemsError) {
            return { error: itemsError.message }
        }
    }

    revalidatePath('/dashboard/quotations')
    return { success: true, id: quotation.id }
}

export async function updateQuotation(id: string, input: {
    client_name: string
    phone?: string
    event_date?: string
    event_time?: string
    location?: string
    category?: string
    items: { id?: string; name: string; price: number; qty: number; discount?: number }[]
}) {
    const supabase = await createClient()

    // Calculate total
    const total_amount = input.items.reduce((acc, item) => {
        const itemTotal = item.price * item.qty
        const discount = item.discount || 0
        return acc + (itemTotal - discount)
    }, 0)

    // Update quotation
    const { error: quotationError } = await supabase
        .from('quotations')
        .update({
            client_name: input.client_name,
            phone: input.phone || null,
            event_date: input.event_date || null,
            event_time: input.event_time || null,
            location: input.location || null,
            category: input.category || 'Wedding',
            total_amount,
        })
        .eq('id', id)

    if (quotationError) {
        return { error: quotationError.message }
    }

    // Delete existing items and re-insert
    await supabase.from('quotation_items').delete().eq('quotation_id', id)

    if (input.items.length > 0) {
        const { error: itemsError } = await supabase
            .from('quotation_items')
            .insert(
                input.items.map(item => ({
                    quotation_id: id,
                    name: item.name,
                    price: item.price,
                    qty: item.qty,
                    discount: item.discount || 0,
                }))
            )

        if (itemsError) {
            return { error: itemsError.message }
        }
    }

    revalidatePath('/dashboard/quotations')
    revalidatePath(`/dashboard/quotations/${id}`)
    return { success: true }
}

export async function deleteQuotation(id: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('quotations')
        .delete()
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/quotations')
    return { success: true }
}

export async function convertQuotationToClient(quotationId: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Not authenticated' }

    // Get quotation with items
    const { data: quotation } = await supabase
        .from('quotations')
        .select(`*, quotation_items (*)`)
        .eq('id', quotationId)
        .single()

    if (!quotation) return { error: 'Quotation not found' }

    // Create client
    const { data: client, error: clientError } = await supabase
        .from('clients')
        .insert({
            user_id: user.id,
            name: quotation.client_name,
            phone: quotation.phone,
            date: quotation.event_date || new Date().toISOString(),
            time: quotation.event_time,
            location: quotation.location,
            category: quotation.category || 'Wedding',

            package_price: quotation.total_amount,
            status: 'Tentative',
        })
        .select()
        .single()

    if (clientError) return { error: clientError.message }

    // Copy items to client_items
    if (quotation.quotation_items && quotation.quotation_items.length > 0) {
        await supabase
            .from('client_items')
            .insert(
                quotation.quotation_items.map((item: any) => ({
                    client_id: client.id,
                    name: item.name,
                    price: item.price,
                    qty: item.qty,
                    discount: item.discount || 0,
                }))
            )
    }

    // Delete quotation after conversion
    await supabase.from('quotations').delete().eq('id', quotationId)

    revalidatePath('/dashboard/quotations')
    revalidatePath('/dashboard/clients')
    return { success: true, clientId: client.id }
}
