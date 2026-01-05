'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import type { CreateClientInput, CreatePaymentInput, EventCategory } from '@/lib/types'

export async function getClients() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return []

    const { data } = await supabase
        .from('clients')
        .select(`
      *,
      payments (*)
    `)
        .eq('user_id', user.id)
        .order('date', { ascending: true })

    return data || []
}

export async function getClient(id: string) {
    const supabase = await createClient()

    const { data } = await supabase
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

    return data
}

export async function createNewClient(input: CreateClientInput) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return { error: 'Not authenticated' }

    const { error } = await supabase
        .from('clients')
        .insert({
            user_id: user.id,
            name: input.name,
            phone: input.phone || null,
            date: input.date,
            time: input.time || null,
            location: input.location || null,
            category: input.category || 'Wedding',
            package_price: input.package_price || 0,
        })

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/clients')
    revalidatePath('/dashboard')
    return { success: true }
}


export async function updateClient(id: string, data: Partial<{
    name: string
    phone: string
    date: string
    time: string
    location: string
    category: EventCategory
    package_price: number
    status: string
}>) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('clients')
        .update(data)
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/clients')
    revalidatePath(`/dashboard/clients/${id}`)
    revalidatePath('/dashboard')
    return { success: true }
}

export async function deleteClient(id: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/dashboard/clients')
    revalidatePath('/dashboard')
    return { success: true }
}

// Payments
export async function addPayment(input: CreatePaymentInput) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('payments')
        .insert({
            client_id: input.client_id,
            amount: input.amount,
            note: input.note || null,
            date: input.date || null,
        })

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/clients/${input.client_id}`)
    revalidatePath('/dashboard')
    return { success: true }
}

export async function deletePayment(id: string, clientId: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('payments')
        .delete()
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/clients/${clientId}`)
    revalidatePath('/dashboard')
    return { success: true }
}

// Client Items
export async function addClientItem(clientId: string, data: { name: string, price: number, qty: number }) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('client_items')
        .insert({
            client_id: clientId,
            ...data
        })

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/clients/${clientId}`)
    return { success: true }
}

export async function updateClientItem(id: string, clientId: string, data: Partial<{ name: string, price: number, qty: number }>) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('client_items')
        .update(data)
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/clients/${clientId}`)
    return { success: true }
}

export async function deleteClientItem(id: string, clientId: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('client_items')
        .delete()
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/clients/${clientId}`)
    return { success: true }
}

// Todos
export async function addTodo(clientId: string, data: { text: string, date?: string }) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('client_todos')
        .insert({
            client_id: clientId,
            text: data.text,
            date: data.date || null,
        })

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/clients/${clientId}`)
    return { success: true }
}

export async function toggleTodo(id: string, clientId: string, completed: boolean) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('client_todos')
        .update({ completed })
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/clients/${clientId}`)
    return { success: true }
}

export async function deleteTodo(id: string, clientId: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('client_todos')
        .delete()
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/clients/${clientId}`)
    return { success: true }
}

// Notes
export async function addNote(clientId: string, data: { title: string, content?: string, date?: string }) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('client_notes')
        .insert({
            client_id: clientId,
            title: data.title,
            content: data.content || null,
            date: data.date || null,
        })

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/clients/${clientId}`)
    return { success: true }
}

export async function deleteNote(id: string, clientId: string) {
    const supabase = await createClient()

    const { error } = await supabase
        .from('client_notes')
        .delete()
        .eq('id', id)

    if (error) {
        return { error: error.message }
    }

    revalidatePath(`/dashboard/clients/${clientId}`)
    return { success: true }
}
