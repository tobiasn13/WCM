// Database types for Supabase

export type UserRole = 'VENDOR' | 'ADMIN'
export type EventCategory = 'Wedding' | 'Engagement' | 'PreWedding' | 'Corporate' | 'Birthday' | 'Other'

export interface Profile {
    id: string
    email: string
    role: UserRole
    created_at: string
    updated_at: string
}

export interface VendorProfile {
    id: string
    user_id: string
    name: string | null
    logo: string | null
    bank_name: string | null
    bank_account: string | null
    account_holder: string | null
    owner_name: string | null
    owner_address: string | null
    invoice_format: string | null
    created_at: string
    updated_at: string
}

export interface Client {
    id: string
    user_id: string
    name: string
    phone: string | null
    date: string
    time: string | null
    location: string | null
    category: EventCategory
    package_price: number
    status: string
    created_at: string
    updated_at: string
    // Relations (loaded separately)
    payments?: Payment[]
    items?: ClientItem[]
    todos?: ClientTodo[]
    notes?: ClientNote[]
    cost_structures?: CostStructure[]
}

export interface Payment {
    id: string
    client_id: string
    amount: number
    note: string | null
    date: string | null
    created_at: string
}

export interface ClientItem {
    id: string
    client_id: string
    name: string
    price: number
    qty: number
    discount: number
    created_at: string
}

export interface ClientTodo {
    id: string
    client_id: string
    text: string
    date: string | null
    completed: boolean
    created_at: string
}

export interface ClientNote {
    id: string
    client_id: string
    title: string
    content: string | null
    date: string | null
    created_at: string
}

export interface CostStructure {
    id: string
    client_id: string
    name: string
    fee: number
    created_at: string
}

export interface Package {
    id: string
    user_id: string
    name: string
    price: number
    description: string | null
    category: EventCategory
    created_at: string
    updated_at: string
}

export interface Quotation {
    id: string
    user_id: string
    client_name: string
    phone: string | null
    event_date: string | null
    event_time: string | null
    location: string | null
    category: EventCategory
    total_amount: number
    created_at: string
    updated_at: string
    // Relations
    items?: QuotationItem[]
}

export interface QuotationItem {
    id: string
    quotation_id: string
    name: string
    price: number
    qty: number
    discount: number
    created_at: string
}

// Form types for creating/updating
export interface CreateClientInput {
    name: string
    phone?: string
    date: string
    time?: string
    location?: string
    category?: EventCategory
    package_price?: number
}

export interface CreatePaymentInput {
    client_id: string
    amount: number
    note?: string
    date?: string
}

export interface CreatePackageInput {
    name: string
    price: number
    description?: string
    category?: EventCategory
}

export interface CreateQuotationInput {
    client_name: string
    phone?: string
    event_date?: string
    event_time?: string
    location?: string
    category?: EventCategory
    total_amount: number
    items: {
        name: string
        price: number
        qty: number
        discount?: number
    }[]
}

// Event categories constant
export const EVENT_CATEGORIES: EventCategory[] = [
    'Wedding',
    'Engagement',
    'PreWedding',
    'Corporate',
    'Birthday',
    'Other'
]
