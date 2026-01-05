'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, Shield, Search } from 'lucide-react'
import { deleteVendor, setUserAsAdmin } from '@/lib/actions/admin'
import { formatDate } from '@/lib/helpers'

interface Vendor {
    id: string
    email: string
    role: string
    created_at: string
    vendor_profiles: {
        name: string | null
        logo: string | null
    } | null
}

export function VendorsPageClient({ vendors }: { vendors: Vendor[] }) {
    const [search, setSearch] = useState('')
    const [showCreateForm, setShowCreateForm] = useState(false)
    const router = useRouter()

    const filteredVendors = vendors.filter(v =>
        v.email.toLowerCase().includes(search.toLowerCase()) ||
        v.vendor_profiles?.name?.toLowerCase().includes(search.toLowerCase())
    )

    async function handleDelete(id: string) {
        if (confirm('Yakin ingin menghapus vendor ini? Semua data klien akan ikut terhapus.')) {
            await deleteVendor(id)
            router.refresh()
        }
    }

    async function handleMakeAdmin(id: string) {
        if (confirm('Jadikan user ini sebagai Admin?')) {
            await setUserAsAdmin(id)
            router.refresh()
        }
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-white">Vendors</h2>
                    <p className="text-gray-400 text-sm">{vendors.length} vendor terdaftar</p>
                </div>
                <Button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700"
                >
                    <Plus size={18} className="mr-2" />
                    Tambah Vendor
                </Button>
            </header>

            {/* Create Form */}
            {showCreateForm && (
                <Card className="bg-gray-800 border-gray-700 animate-in slide-in-from-top-4">
                    <CardHeader>
                        <CardTitle className="text-white">Buat Akun Vendor Baru</CardTitle>
                        <CardDescription className="text-gray-400">
                            Untuk saat ini, vendor dapat mendaftar sendiri melalui halaman signup.
                            Fitur pembuatan akun oleh admin memerlukan setup service role key.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input placeholder="Email" className="bg-gray-700 border-gray-600 text-white" disabled />
                            <Input placeholder="Password" type="password" className="bg-gray-700 border-gray-600 text-white" disabled />
                        </div>
                        <p className="text-sm text-amber-400 mt-4">
                            💡 Vendor dapat mendaftar melalui: {typeof window !== 'undefined' ? window.location.origin : ''}/signup
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <Input
                    placeholder="Cari vendor..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-700 text-white"
                />
            </div>

            {/* Table */}
            <Card className="bg-gray-800 border-gray-700">
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="border-gray-700 hover:bg-gray-700/50">
                                <TableHead className="text-gray-400">Vendor</TableHead>
                                <TableHead className="text-gray-400">Email</TableHead>
                                <TableHead className="text-gray-400">Terdaftar</TableHead>
                                <TableHead className="text-gray-400 text-right">Aksi</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredVendors.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center text-gray-500 py-8">
                                        Tidak ada vendor ditemukan
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredVendors.map((vendor) => (
                                    <TableRow key={vendor.id} className="border-gray-700 hover:bg-gray-700/50">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <Avatar className="h-9 w-9">
                                                    <AvatarImage src={vendor.vendor_profiles?.logo || ''} />
                                                    <AvatarFallback className="bg-purple-900 text-purple-300">
                                                        {vendor.vendor_profiles?.name?.charAt(0) || vendor.email.charAt(0).toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="text-white font-medium">
                                                    {vendor.vendor_profiles?.name || 'Belum diisi'}
                                                </span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-gray-300">{vendor.email}</TableCell>
                                        <TableCell className="text-gray-400 text-sm">
                                            {formatDate(vendor.created_at)}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-purple-400 hover:text-purple-300 hover:bg-purple-900/20"
                                                    onClick={() => handleMakeAdmin(vendor.id)}
                                                    title="Jadikan Admin"
                                                >
                                                    <Shield size={16} />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                                                    onClick={() => handleDelete(vendor.id)}
                                                    title="Hapus"
                                                >
                                                    <Trash2 size={16} />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    )
}
