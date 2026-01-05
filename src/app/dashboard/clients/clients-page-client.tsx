'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Plus, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'
import { createNewClient } from '@/lib/actions/clients'
import { formatCurrency, formatDate, calculatePaidAmount, getMonthYear } from '@/lib/helpers'
import { EVENT_CATEGORIES, type Client, type EventCategory } from '@/lib/types'

interface ClientWithPayments {
    id: string
    name: string
    phone: string | null
    date: string
    time: string | null
    location: string | null
    category: string
    package_price: number
    payments: { amount: number }[]
}

export function ClientsPageClient({ initialClients }: { initialClients: ClientWithPayments[] }) {
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        date: '',
        time: '',
        location: '',
        category: 'Wedding' as EventCategory,
        package_price: 0,
        isFullDay: false,
    })
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    // Group clients by month
    const groupedClients = initialClients.reduce((groups, client) => {
        const monthYear = getMonthYear(client.date)
        if (!groups[monthYear]) {
            groups[monthYear] = []
        }
        groups[monthYear].push(client)
        return groups
    }, {} as Record<string, ClientWithPayments[]>)

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)

        const result = await createNewClient({
            name: formData.name,
            phone: formData.phone || undefined,
            date: formData.date,
            time: formData.isFullDay ? 'Full Day' : formData.time || undefined,
            location: formData.location || undefined,
            category: formData.category,
            package_price: formData.package_price,
        })

        setLoading(false)


        if (result.success) {
            toast.success('Client added successfully')
            setIsFormOpen(false)
            setFormData({
                name: '',
                phone: '',
                date: '',
                time: '',
                location: '',
                category: 'Wedding',
                package_price: 0,
                isFullDay: false,
            })
            router.refresh()
        } else {
            toast.error(result.error || 'Failed to add client')
        }
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold gradient-text">Client List</h2>
                    <p className="text-[var(--muted-foreground)] text-sm">{initialClients.length} registered clients</p>
                </div>
                <Button
                    onClick={() => setIsFormOpen(!isFormOpen)}
                    className="btn-champagne"
                >
                    <Plus size={18} className="mr-2" />
                    Add Client
                </Button>
            </header>

            {/* Add Client Form */}
            {isFormOpen && (
                <Card className="border shadow-lg animate-in slide-in-from-top-4 duration-300">
                    <CardHeader>
                        <CardTitle>Add New Client</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Couple/Client Name *</Label>
                                <Input
                                    required
                                    placeholder="e.g. Andy & Budi"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Event Date *</Label>
                                <Input
                                    required
                                    type="date"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Time</Label>
                                <div className="flex items-center gap-4">
                                    <label className="flex items-center gap-2 text-sm">
                                        <input
                                            type="radio"
                                            checked={!formData.isFullDay}
                                            onChange={() => setFormData({ ...formData, isFullDay: false })}
                                        />
                                        Specific Time
                                    </label>
                                    <label className="flex items-center gap-2 text-sm">
                                        <input
                                            type="radio"
                                            checked={formData.isFullDay}
                                            onChange={() => setFormData({ ...formData, isFullDay: true })}
                                        />
                                        Full Day
                                    </label>
                                    {!formData.isFullDay && (
                                        <Input
                                            type="time"
                                            className="w-32"
                                            value={formData.time}
                                            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                        />
                                    )}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Location</Label>
                                <Input
                                    placeholder="Venue Name"
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>WhatsApp No.</Label>
                                <Input
                                    type="tel"
                                    placeholder="08..."
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Category</Label>
                                <Select
                                    value={formData.category}
                                    onValueChange={(value) => setFormData({ ...formData, category: value as EventCategory })}
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {EVENT_CATEGORIES.map((cat) => (
                                            <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label>Package Value (Rp)</Label>
                                <Input
                                    type="number"
                                    placeholder="0"
                                    value={formData.package_price || ''}
                                    onChange={(e) => setFormData({ ...formData, package_price: parseInt(e.target.value) || 0 })}
                                />
                            </div>
                            <div className="md:col-span-2 flex justify-end gap-2">
                                <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-champagne"
                                >
                                    {loading ? 'Saving...' : 'Save Client'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* Client List */}
            <div className="space-y-8">
                {Object.keys(groupedClients).length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                        <p className="text-lg">No clients yet</p>
                        <p className="text-sm">Click "Add Client" to create your first client</p>
                    </div>
                ) : (
                    Object.entries(groupedClients).map(([monthYear, clients]) => (
                        <div key={monthYear} className="animate-in fade-in duration-500">
                            <h3 className="text-sm font-bold text-[var(--champagne-700)] uppercase tracking-wider mb-3 pl-3 border-l-4 border-[var(--champagne-500)]">
                                {monthYear}
                            </h3>
                            <div className="grid gap-3">
                                {clients.map((client) => {
                                    const paid = calculatePaidAmount(client.payments || [])
                                    const remaining = client.package_price - paid
                                    const isLunas = remaining <= 0

                                    return (
                                        <Link
                                            key={client.id}
                                            href={`/dashboard/clients/${client.id}`}
                                            className="glass-card p-4 rounded-xl border border-[var(--glass-border)] hover:border-[var(--champagne-400)] transition flex justify-between items-center group relative overflow-hidden"
                                        >
                                            <div className="absolute inset-0 bg-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                            <div className="flex items-center gap-4 relative z-10">
                                                <div className="h-10 w-10 rounded-full bg-[var(--champagne-100)] text-[var(--champagne-900)] flex items-center justify-center font-bold shadow-sm">
                                                    {client.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-[var(--foreground)] group-hover:text-[var(--champagne-800)] transition">
                                                        {client.name}
                                                    </h4>
                                                    <p className="text-xs text-[var(--muted-foreground)]">
                                                        {formatDate(client.date)} • {client.location || '-'}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right relative z-10">
                                                <p className="font-bold text-[var(--foreground)] text-sm">
                                                    {formatCurrency(client.package_price)}
                                                </p>
                                                <div className="flex flex-col items-end gap-1">
                                                    {isLunas ? (
                                                        <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
                                                            Paid Off
                                                        </span>
                                                    ) : (
                                                        <>
                                                            <span className="text-[10px] text-rose-500 font-medium">
                                                                Remaining: {formatCurrency(remaining)}
                                                            </span>
                                                            <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--champagne-100)] text-[var(--champagne-800)] border border-[var(--champagne-200)] font-medium">
                                                                Unpaid
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </Link>
                                    )
                                })}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
