// Utility functions

export function formatCurrency(amount: number): string {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount || 0)
}

export function formatDate(val: string | Date | null): string {
    if (!val) return '-'
    try {
        const date = typeof val === 'string' ? new Date(val) : val
        if (isNaN(date.getTime())) return '-'
        const options: Intl.DateTimeFormatOptions = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }
        return date.toLocaleDateString('en-US', options)
    } catch {
        return '-'
    }
}

export function formatShortDate(val: string | Date | null): string {
    if (!val) return '-'
    try {
        const date = typeof val === 'string' ? new Date(val) : val
        if (isNaN(date.getTime())) return '-'
        return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
    } catch {
        return '-'
    }
}

export function formatLongDate(val: string | Date | null): {
    dayName: string
    day: number
    month: string
    year: number
} {
    const d = val ? (typeof val === 'string' ? new Date(val) : val) : new Date()
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ]
    return {
        dayName: days[d.getDay()],
        day: d.getDate(),
        month: months[d.getMonth()],
        year: d.getFullYear()
    }
}

export function formatWALink(number: string | null): string {
    if (!number) return ''
    let clean = number.toString().replace(/\D/g, '')
    if (clean.startsWith('0')) {
        clean = '62' + clean.slice(1)
    }
    return `https://wa.me/${clean}`
}

export function getMonthYear(date: string | Date): string {
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

export function calculatePaidAmount(payments: { amount: number }[]): number {
    return payments.reduce((acc, p) => acc + (p.amount || 0), 0)
}

export function calculateRemainingAmount(packagePrice: number, payments: { amount: number }[]): number {
    return packagePrice - calculatePaidAmount(payments)
}

export function isWithinDays(date: string | Date, days: number): boolean {
    const d = typeof date === 'string' ? new Date(date) : date
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const diffDays = Math.ceil((d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return diffDays >= 0 && diffDays <= days
}
