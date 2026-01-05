'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Search, Phone } from 'lucide-react'
import { formatDate, formatCurrency } from '@/lib/helpers'

interface ClientWithVendor {
    id: string
    name: string
    phone: string | null
    date: string
    time: string | null
    location: string | null
    category: string
    package_price: number
    profiles: {
        email: string
        vendor_profiles: {
            name: string | null
        } | null
    } | null
}

export function ClientsPageClient({ clients }: { clients: ClientWithVendor[] }) {
    const [search, setSearch] = useState('')

    const filteredClients = clients.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.profiles?.email.toLowerCase().includes(search.toLowerCase()) ||
        c.profiles?.vendor_profiles?.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.phone?.includes(search)
    )

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header>
                <h2 className="text-2xl font-bold text-white">All Clients</h2>
                <p className="text-gray-400 text-sm">{clients.length} klien dari semua vendor</p>
            </header>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <Input
                    placeholder="Cari klien, vendor, atau nomor telepon..."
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
                                <TableHead className="text-gray-400">Klien</TableHead>
                                <TableHead className="text-gray-400">Vendor</TableHead>
                                <TableHead className="text-gray-400">Tanggal</TableHead>
                                <TableHead className="text-gray-400">WhatsApp</TableHead>
                                <TableHead className="text-gray-400">Kategori</TableHead>
                                <TableHead className="text-gray-400 text-right">Nilai Paket</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredClients.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center text-gray-500 py-8">
                                        Tidak ada klien ditemukan
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredClients.map((client) => (
                                    <TableRow key={client.id} className="border-gray-700 hover:bg-gray-700/50">
                                        <TableCell>
                                            <div>
                                                <p className="text-white font-medium">{client.name}</p>
                                                <p className="text-xs text-gray-500">{client.location || '-'}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div>
                                                <p className="text-gray-300 text-sm">
                                                    {client.profiles?.vendor_profiles?.name || 'Belum diisi'}
                                                </p>
                                                <p className="text-xs text-gray-500">{client.profiles?.email}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-gray-300 text-sm">
                                            {formatDate(client.date)}
                                            {client.time && <span className="text-gray-500 ml-1">• {client.time}</span>}
                                        </TableCell>
                                        <TableCell>
                                            {client.phone ? (
                                                <a
                                                    href={`https://wa.me/${client.phone.replace(/\D/g, '').replace(/^0/, '62')}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 text-green-400 hover:text-green-300 text-sm"
                                                >
                                                    <Phone size={14} />
                                                    {client.phone}
                                                </a>
                                            ) : (
                                                <span className="text-gray-500">-</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="text-purple-400 border-purple-700">
                                                {client.category}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right text-white font-medium">
                                            {formatCurrency(client.package_price)}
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
