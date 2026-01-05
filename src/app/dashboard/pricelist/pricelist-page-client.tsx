'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, Edit, Package, Tag, X, Check } from 'lucide-react'
import { createPackage, updatePackage, deletePackage } from '@/lib/actions/packages'
import { formatCurrency } from '@/lib/helpers'
import { EVENT_CATEGORIES, type EventCategory, type Package as PackageType } from '@/lib/types'

const categoryColors: Record<EventCategory, string> = {
    Wedding: 'bg-pink-100 text-pink-700 border-pink-200',
    Engagement: 'bg-purple-100 text-purple-700 border-purple-200',
    PreWedding: 'bg-blue-100 text-blue-700 border-blue-200',
    Corporate: 'bg-gray-100 text-gray-700 border-gray-200',
    Birthday: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    Other: 'bg-green-100 text-green-700 border-green-200',
}

export function PricelistPageClient({ packages }: { packages: PackageType[] }) {
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [filterCategory, setFilterCategory] = useState<string>('all')
    const [formData, setFormData] = useState({
        name: '',
        price: 0,
        description: '',
        category: 'Wedding' as EventCategory,
    })
    const [loading, setLoading] = useState(false)
    const router = useRouter()

    const filteredPackages = filterCategory === 'all'
        ? packages
        : packages.filter(p => p.category === filterCategory)

    // Group packages by category
    const groupedPackages = filteredPackages.reduce((groups, pkg) => {
        const cat = pkg.category || 'Other'
        if (!groups[cat]) groups[cat] = []
        groups[cat].push(pkg)
        return groups
    }, {} as Record<string, PackageType[]>)

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)

        if (editingId) {
            await updatePackage(editingId, formData)
        } else {
            await createPackage(formData)
        }

        setLoading(false)
        setIsFormOpen(false)
        setEditingId(null)
        setFormData({ name: '', price: 0, description: '', category: 'Wedding' })
        router.refresh()
    }

    function handleEdit(pkg: PackageType) {
        setFormData({
            name: pkg.name,
            price: pkg.price,
            description: pkg.description || '',
            category: pkg.category,
        })
        setEditingId(pkg.id)
        setIsFormOpen(true)
    }

    async function handleDelete(id: string) {
        if (confirm('Delete this package?')) {
            await deletePackage(id)
            router.refresh()
        }
    }

    function handleCancel() {
        setIsFormOpen(false)
        setEditingId(null)
        setFormData({ name: '', price: 0, description: '', category: 'Wedding' })
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Pricelist</h2>
                    <p className="text-gray-500 text-sm">{packages.length} service packages</p>
                </div>
                <div className="flex gap-2">
                    <Select value={filterCategory} onValueChange={setFilterCategory}>
                        <SelectTrigger className="w-[150px]">
                            <SelectValue placeholder="Filter" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Categories</SelectItem>
                            {EVENT_CATEGORIES.map((cat) => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button
                        onClick={() => setIsFormOpen(true)}
                        className="btn-champagne"
                    >
                        <Plus size={18} className="mr-2" />
                        Add Package
                    </Button>
                </div>
            </header>

            {/* Add/Edit Form */}
            {isFormOpen && (
                <Card className="border shadow-lg animate-in slide-in-from-top-4 duration-300">
                    <CardHeader>
                        <CardTitle>{editingId ? 'Edit Package' : 'Create New Package'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Package Name *</Label>
                                    <Input
                                        required
                                        placeholder="e.g. Intimate Package 100 Pax"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Price (Rp) *</Label>
                                    <Input
                                        required
                                        type="number"
                                        placeholder="0"
                                        value={formData.price || ''}
                                        onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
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
                                    <Label>Description</Label>
                                    <Textarea
                                        placeholder="Service details included in package..."
                                        className="min-h-[100px]"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="ghost" onClick={handleCancel}>
                                    <X size={16} className="mr-1" />
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-champagne"
                                >
                                    <Check size={16} className="mr-1" />
                                    {loading ? 'Saving...' : 'Save Package'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            {/* Package List */}
            <div className="space-y-8">
                {Object.keys(groupedPackages).length === 0 ? (
                    <div className="text-center py-12 text-gray-400">
                        <Package size={48} className="mx-auto mb-4 opacity-50" />
                        <p className="text-lg">No packages yet</p>
                        <p className="text-sm">Click "Add Package" to create your first service package</p>
                    </div>
                ) : (
                    Object.entries(groupedPackages).map(([category, pkgs]) => (
                        <div key={category} className="animate-in fade-in duration-500">
                            <div className="flex items-center gap-2 mb-4">
                                <Tag size={16} className="text-amber-500" />
                                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wider">
                                    {category}
                                </h3>
                                <Badge variant="outline" className="text-xs">{pkgs.length}</Badge>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {pkgs.map((pkg) => (
                                    <Card
                                        key={pkg.id}
                                        className="bg-gradient-to-br from-[var(--champagne-400)] to-[var(--champagne-600)] text-white border-0 shadow-md hover:shadow-xl transition-all group relative overflow-hidden"
                                    >
                                        <CardContent className="p-5 relative z-10">
                                            <div className="flex justify-between items-start mb-2">
                                                <Badge className="bg-white/20 text-white border-white/20 backdrop-blur-sm shadow-sm hover:bg-white/30">
                                                    {pkg.category}
                                                </Badge>
                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition bg-white/10 backdrop-blur-sm rounded-lg p-1">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-white hover:bg-white/20"
                                                        onClick={() => handleEdit(pkg)}
                                                    >
                                                        <Edit size={14} />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="h-8 w-8 text-white hover:bg-red-500/20 hover:text-red-100"
                                                        onClick={() => handleDelete(pkg.id)}
                                                    >
                                                        <Trash2 size={14} />
                                                    </Button>
                                                </div>
                                            </div>
                                            <h4 className="font-bold text-white text-xl mb-2">{pkg.name}</h4>
                                            <p className="text-3xl font-bold text-white drop-shadow-sm mb-3">
                                                {formatCurrency(pkg.price)}
                                            </p>
                                            {pkg.description && (
                                                <p className="text-sm text-white/80 whitespace-pre-line">
                                                    {pkg.description}
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
