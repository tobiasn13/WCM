'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
    Plus, Trash2, ClipboardList, Eye, UserPlus, Download,
    Phone, Calendar, MapPin, Package, X
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { createQuotation, deleteQuotation, convertQuotationToClient } from '@/lib/actions/quotations'
import { formatCurrency, formatDate } from '@/lib/helpers'
import { Quotation, QuotationItem, Package as PackageType, EVENT_CATEGORIES, EventCategory } from '@/lib/types'
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'

interface QuotationWithItems extends Quotation {
    quotation_items: QuotationItem[]
}

interface QuotationFormItem {
    id?: string
    name: string
    price: number
    qty: number
    discount: number
}

export function QuotationsPageClient({
    quotations,
    packages,
    vendorProfile
}: {
    quotations: QuotationWithItems[]
    packages: PackageType[]
    vendorProfile?: any
}) {
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [showImportModal, setShowImportModal] = useState(false)
    const [previewQuotation, setPreviewQuotation] = useState<QuotationWithItems | null>(null)
    const [formData, setFormData] = useState({
        client_name: '',
        phone: '',
        event_date: '',
        event_time: '',
        location: '',
        category: 'Wedding' as EventCategory,
    })
    const [items, setItems] = useState<QuotationFormItem[]>([])
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const totalAmount = items.reduce((acc, item) => {
        return acc + (item.price * item.qty) - item.discount
    }, 0)

    function handleAddItem() {
        setItems([...items, { name: '', price: 0, qty: 1, discount: 0 }])
    }

    function handleRemoveItem(index: number) {
        setItems(items.filter((_, i) => i !== index))
    }

    function handleUpdateItem(index: number, field: keyof QuotationFormItem, value: string | number) {
        const newItems = [...items]
        newItems[index] = { ...newItems[index], [field]: value }
        setItems(newItems)
    }

    function handleImportPackage(pkg: PackageType) {
        setItems([...items, {
            name: `${pkg.name}\n${pkg.description || ''}`.trim(),
            price: pkg.price,
            qty: 1,
            discount: 0,
        }])
        // Should we auto-set category? Yes
        setFormData(prev => ({ ...prev, category: pkg.category }))
        setShowImportModal(false)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (items.length === 0) {
            alert('Add at least 1 item')
            return
        }
        setLoading(true)

        const result = await createQuotation({
            ...formData,
            items: items.map(item => ({
                name: item.name,
                price: item.price,
                qty: item.qty,
                discount: item.discount,
            })),
        })

        setLoading(false)

        if (result.success) {
            setIsFormOpen(false)
            if (result.success) {
                setIsFormOpen(false)
                setFormData({ client_name: '', phone: '', event_date: '', event_time: '', location: '', category: 'Wedding' })
                setItems([])
                router.refresh()
            }
            setItems([])
            router.refresh()
        }
    }

    async function handleDelete(id: string) {
        if (confirm('Delete this quotation?')) {
            await deleteQuotation(id)
            router.refresh()
        }
    }

    async function handleConvert(id: string) {
        if (confirm('Convert this quotation to Active Client? Quotation will be deleted after conversion.')) {
            const result = await convertQuotationToClient(id)
            if (result.success && result.clientId) {
                router.push(`/dashboard/clients/${result.clientId}`)
            }
        }
    }

    function handleCancel() {
        setIsFormOpen(false)
        setFormData({ client_name: '', phone: '', event_date: '', event_time: '', location: '', category: 'Wedding' })
        setItems([])
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Quotations</h2>
                    <p className="text-gray-500 text-sm">{quotations.length} quotations</p>
                </div>
                <Button
                    onClick={() => setIsFormOpen(true)}
                    className="btn-champagne"
                >
                    <Plus size={18} className="mr-2" />
                    Create Quotation
                </Button>
            </header>

            {/* Create Form */}
            {isFormOpen && (
                <Card className="border shadow-lg animate-in slide-in-from-top-4 duration-300">
                    <CardHeader>
                        <CardTitle>Create New Quotation</CardTitle>
                        <CardDescription>Create price quote for potential client</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Client Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <Label>Client Name *</Label>
                                    <Input
                                        required
                                        placeholder="Couple Name"
                                        value={formData.client_name}
                                        onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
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
                                    <Label>Event Date</Label>
                                    <Input
                                        type="date"
                                        value={formData.event_date}
                                        onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Time</Label>
                                    <Input
                                        type="time"
                                        value={formData.event_time}
                                        onChange={(e) => setFormData({ ...formData, event_time: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <Label>Location</Label>
                                    <Input
                                        placeholder="Venue / Event Location"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Event Category</Label>
                                    <Select
                                        value={formData.category}
                                        onValueChange={(val: EventCategory) => setFormData({ ...formData, category: val })}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select Category" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {EVENT_CATEGORIES.map(cat => (
                                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {/* Items */}
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <Label className="text-base font-semibold">Service Items</Label>
                                    <div className="flex gap-2">
                                        <Button type="button" variant="outline" size="sm" onClick={() => setShowImportModal(true)}>
                                            <Download size={14} className="mr-1" />
                                            Import Pricelist
                                        </Button>
                                        <Button type="button" size="sm" onClick={handleAddItem} className="bg-[var(--champagne-500)] hover:bg-[var(--champagne-600)] text-white">
                                            <Plus size={14} className="mr-1" />
                                            Add Item
                                        </Button>
                                    </div>
                                </div>

                                {items.length === 0 ? (
                                    <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed text-gray-400">
                                        <Package size={32} className="mx-auto mb-2 opacity-50" />
                                        <p>No items. Click "Import Pricelist" or "Add Item"</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {items.map((item, index) => (
                                            <div key={index} className="grid grid-cols-12 gap-2 items-start bg-gray-50 p-3 rounded-lg">
                                                <div className="col-span-5">
                                                    <Input
                                                        placeholder="Item/Package name"
                                                        value={item.name}
                                                        onChange={(e) => handleUpdateItem(index, 'name', e.target.value)}
                                                    />
                                                </div>
                                                <div className="col-span-2">
                                                    <Input
                                                        type="number"
                                                        placeholder="Price"
                                                        value={item.price || ''}
                                                        onChange={(e) => handleUpdateItem(index, 'price', parseInt(e.target.value) || 0)}
                                                    />
                                                </div>
                                                <div className="col-span-1">
                                                    <Input
                                                        type="number"
                                                        placeholder="Qty"
                                                        value={item.qty || ''}
                                                        onChange={(e) => handleUpdateItem(index, 'qty', parseInt(e.target.value) || 1)}
                                                    />
                                                </div>
                                                <div className="col-span-2">
                                                    <Input
                                                        type="number"
                                                        placeholder="Discount"
                                                        value={item.discount || ''}
                                                        onChange={(e) => handleUpdateItem(index, 'discount', parseInt(e.target.value) || 0)}
                                                    />
                                                </div>
                                                <div className="col-span-1 text-right font-medium py-2 text-sm">
                                                    {formatCurrency((item.price * item.qty) - item.discount)}
                                                </div>
                                                <div className="col-span-1">
                                                    <Button type="button" variant="ghost" size="icon" className="text-red-500" onClick={() => handleRemoveItem(index)}>
                                                        <Trash2 size={16} />
                                                    </Button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="flex justify-end pt-4 border-t">
                                    <div className="text-right">
                                        <p className="text-sm text-gray-500">Estimated Total</p>
                                        <p className="text-2xl font-bold text-amber-600">{formatCurrency(totalAmount)}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="ghost" onClick={handleCancel}>Cancel</Button>
                                <Button type="submit" disabled={loading} className="btn-champagne">
                                    {loading ? 'Saving...' : 'Save Quotation'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {quotations.length === 0 ? (
                    <div className="col-span-full text-center py-12 text-gray-400">
                        <ClipboardList size={48} className="mx-auto mb-4 opacity-50" />
                        <p className="text-lg">No quotations yet</p>
                        <p className="text-sm">Create quotation for your potential clients</p>
                    </div>
                ) : (
                    quotations.map((q) => (
                        <Card key={q.id} className="bg-gradient-to-br from-[var(--champagne-400)] to-[var(--champagne-600)] text-white border-0 shadow-md hover:shadow-xl transition-all group relative overflow-hidden">
                            <CardContent className="p-5 relative z-10">
                                <div className="flex justify-between items-start mb-3">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <Badge className="bg-white/20 text-white border-white/20 backdrop-blur-sm shadow-sm hover:bg-white/30">
                                                {q.category || 'Wedding'}
                                            </Badge>
                                        </div>
                                        <h4 className="font-bold text-white text-2xl">{q.client_name}</h4>
                                        <p className="text-base text-white/80">
                                            {q.event_date ? formatDate(q.event_date) : 'Date not set'}
                                        </p>
                                    </div>
                                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition bg-white/10 backdrop-blur-sm rounded-lg p-1">
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" onClick={() => setPreviewQuotation(q)} title="Preview">
                                            <Eye size={14} />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-white/20" onClick={() => handleConvert(q.id)} title="Convert to Client">
                                            <UserPlus size={14} />
                                        </Button>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-white hover:bg-red-500/20 hover:text-red-100" onClick={() => handleDelete(q.id)} title="Delete">
                                            <Trash2 size={14} />
                                        </Button>
                                    </div>
                                </div>

                                {q.location && (
                                    <p className="text-lg text-white/90 flex items-center gap-1 mb-2">
                                        <MapPin size={16} /> {q.location}
                                    </p>
                                )}

                                {q.quotation_items && q.quotation_items.length > 0 ? (
                                    <div className="mb-4">
                                        <ul className="space-y-1 mb-2">
                                            {q.quotation_items.slice(0, 3).map((item, idx) => (
                                                <li key={idx} className="text-sm text-white/90 flex justify-between">
                                                    <span className="truncate mr-2">• {item.name}</span>
                                                </li>
                                            ))}
                                        </ul>
                                        {q.quotation_items.length > 3 && (
                                            <p className="text-xs text-white/70 italic">
                                                + {q.quotation_items.length - 3} more items
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-sm text-white/70 mb-3">No items</p>
                                )}

                                <p className="text-3xl font-bold text-white drop-shadow-sm">
                                    {formatCurrency(q.total_amount)}
                                </p>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* Import Modal */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white p-6 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-xl">Import from Pricelist</h3>
                            <Button variant="ghost" onClick={() => setShowImportModal(false)}>×</Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {packages.length === 0 ? (
                                <p className="col-span-full text-center text-gray-400 py-8">
                                    No packages in Pricelist. Create package in Pricelist menu.
                                </p>
                            ) : (
                                packages.map((pkg) => (
                                    <div
                                        key={pkg.id}
                                        className="border border-[var(--champagne-200)] rounded-xl p-4 cursor-pointer hover:shadow-lg hover:border-[var(--champagne-400)] transition bg-[var(--champagne-50)]/50 glass-card"
                                        onClick={() => handleImportPackage(pkg)}
                                    >
                                        <h4 className="font-bold text-[var(--champagne-700)]">{pkg.name}</h4>
                                        <p className="text-lg font-bold text-gray-800 my-2">{formatCurrency(pkg.price)}</p>
                                        <p className="text-xs text-gray-600 line-clamp-3">{pkg.description}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Preview Modal */}
            {previewQuotation && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-8">
                            <div className="flex justify-between items-start mb-8">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800">QUOTATION</h2>
                                    <p className="text-sm text-gray-500">Price Quote</p>
                                </div>
                                <div className="text-right">
                                    <div className="flex items-center justify-end gap-3 mb-4 print:mb-0">
                                        <div className="flex flex-col items-end">
                                            <h3 className="font-bold text-lg text-gray-800">{vendorProfile?.name || 'Vendor Name'}</h3>
                                            <p className="text-xs text-gray-500">Vendor</p>
                                        </div>
                                        <Avatar className="h-16 w-16 border border-amber-200/50 shadow-sm">
                                            <AvatarImage src={vendorProfile?.logo || ''} alt={vendorProfile?.name || 'Vendor'} />
                                            <AvatarFallback className="bg-[var(--champagne-100)] text-[var(--champagne-800)] font-bold">
                                                {vendorProfile?.name ? vendorProfile.name.charAt(0).toUpperCase() : 'V'}
                                            </AvatarFallback>
                                        </Avatar>
                                    </div>
                                    <Button variant="ghost" className="print:hidden absolute top-4 right-4" onClick={() => setPreviewQuotation(null)}>
                                        <X size={24} />
                                    </Button>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="text-gray-500">To</p>
                                        <p className="font-bold">{previewQuotation.client_name}</p>
                                        {previewQuotation.phone && <p>{previewQuotation.phone}</p>}
                                    </div>
                                    <div className="text-right">
                                        <p className="text-gray-500">Date</p>
                                        <p className="font-bold">{previewQuotation.event_date ? formatDate(previewQuotation.event_date) : '-'}</p>
                                        {previewQuotation.location && <p>{previewQuotation.location}</p>}
                                    </div>
                                </div>

                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-gray-200">
                                            <th className="text-left py-2">Item</th>
                                            <th className="text-center py-2 w-16">Qty</th>
                                            <th className="text-right py-2 w-28">Price</th>
                                            <th className="text-right py-2 w-28">Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {previewQuotation.quotation_items?.map((item, i) => (
                                            <tr key={i} className="border-b border-gray-100">
                                                <td className="py-2 whitespace-pre-line">{item.name}</td>
                                                <td className="text-center py-2">{item.qty}</td>
                                                <td className="text-right py-2">{formatCurrency(item.price)}</td>
                                                <td className="text-right py-2">{formatCurrency(item.price * item.qty - item.discount)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot>
                                        <tr className="font-bold">
                                            <td colSpan={3} className="text-right py-4">TOTAL</td>
                                            <td className="text-right py-4 text-amber-600 text-lg">
                                                {formatCurrency(previewQuotation.total_amount)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>

                                <div className="flex justify-end gap-2 pt-4">
                                    <Button variant="outline" onClick={() => window.print()}>
                                        <Download size={16} className="mr-1" />
                                        Print / PDF
                                    </Button>
                                    <Button
                                        className="bg-green-500 hover:bg-green-600"
                                        onClick={() => {
                                            setPreviewQuotation(null)
                                            handleConvert(previewQuotation.id)
                                        }}
                                    >
                                        <UserPlus size={16} className="mr-1" />
                                        Konversi ke Klien
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
