'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import {
    Save, Building2, CreditCard, User, Mail,
    MapPin, FileSignature, Upload, Check
} from 'lucide-react'
import { updateVendorProfile } from '@/lib/actions/auth'
import { createClient } from '@/lib/supabase/client'
import type { VendorProfile } from '@/lib/types'

export function ProfilePageClient({
    vendorProfile,
    email
}: {
    vendorProfile: VendorProfile | null
    email: string
}) {
    const [formData, setFormData] = useState({
        name: vendorProfile?.name || '',
        logo: vendorProfile?.logo || '',
        bank_name: vendorProfile?.bank_name || '',
        bank_account: vendorProfile?.bank_account || '',
        account_holder: vendorProfile?.account_holder || '',
        owner_name: vendorProfile?.owner_name || '',
        owner_address: vendorProfile?.owner_address || '',
        invoice_format: vendorProfile?.invoice_format || 'INV/{YYYY}/{ID}',
    })
    const [loading, setLoading] = useState(false)
    const [saved, setSaved] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
        if (!e.target.files?.length) return
        const file = e.target.files[0]

        // Prevent submission while uploading
        setLoading(true)

        const fileExt = file.name.split('.').pop()
        const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`
        const filePath = `logos/${fileName}`

        const { error: uploadError } = await supabase.storage
            .from('vendor-assets')
            .upload(filePath, file)

        if (uploadError) {
            console.error('Upload error:', uploadError)
            setLoading(false)
            alert('Gagal mengupload gambar. Pastikan bucket "vendor-assets" sudah dibuat.')
            return
        }

        const { data: { publicUrl } } = supabase.storage
            .from('vendor-assets')
            .getPublicUrl(filePath)

        // 1. Update local state
        setFormData(prev => ({ ...prev, logo: publicUrl }))

        // 2. Auto-save to DB to trigger Sidebar update
        const result = await updateVendorProfile({ logo: publicUrl })

        if (result.success) {
            router.refresh() // Updates Sidebar
            setSaved(true)
            setTimeout(() => setSaved(false), 3000)
        }

        setLoading(false)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setLoading(true)
        setSaved(false)

        const result = await updateVendorProfile(formData)

        setLoading(false)

        if (result.success) {
            setSaved(true)
            setTimeout(() => setSaved(false), 3000)
            router.refresh()
        }
    }

    return (
        <div className="space-y-6 max-w-3xl animate-in fade-in duration-500">
            <header>
                <h2 className="text-2xl font-bold text-gray-800">Profil Vendor</h2>
                <p className="text-gray-500 text-sm">Pengaturan bisnis dan informasi untuk dokumen</p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Business Info */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Building2 size={20} />
                            Informasi Bisnis
                        </CardTitle>
                        <CardDescription>
                            Informasi ini akan muncul di kop surat Invoice, Kwitansi, dan MOU
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center gap-6">
                            <Avatar className="h-20 w-20 border-2">
                                <AvatarImage src={formData.logo} alt={formData.name} />
                                <AvatarFallback className="bg-amber-100 text-amber-700 text-2xl font-bold">
                                    {formData.name ? formData.name.charAt(0).toUpperCase() : 'V'}
                                </AvatarFallback>
                            </Avatar>
                            <div className="space-y-2 flex-1">
                                <Label>Logo Bisnis</Label>
                                <div className="flex gap-3 items-center">
                                    <div className="relative">
                                        <Button type="button" variant="outline" disabled={loading} className="relative overflow-hidden">
                                            <Upload size={16} className="mr-2" />
                                            {loading ? 'Mengupload...' : 'Upload Logo'}
                                            <Input
                                                type="file"
                                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                                                onChange={handleFileUpload}
                                                accept="image/*"
                                                disabled={loading}
                                            />
                                        </Button>
                                    </div>
                                    {formData.logo && (
                                        <span className="text-xs text-green-600 flex items-center gap-1">
                                            <Check size={12} /> Logo terpasang
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-gray-400">Logo otomatis tersimpan saat diupload</p>
                            </div>
                        </div>

                        <Separator />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2 md:col-span-2">
                                <Label>Nama Bisnis / Vendor *</Label>
                                <Input
                                    placeholder="Contoh: XYZ Wedding Organizer"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label className="flex items-center gap-2">
                                    <Mail size={14} />
                                    Email
                                </Label>
                                <Input value={email} disabled className="bg-gray-50" />
                                <p className="text-xs text-gray-400">Email tidak dapat diubah</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Owner Info */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <User size={20} />
                            Informasi Pemilik
                        </CardTitle>
                        <CardDescription>
                            Data pemilik untuk tanda tangan MOU dan dokumen resmi
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Nama Pemilik / Direktur</Label>
                                <Input
                                    placeholder="Nama lengkap"
                                    value={formData.owner_name}
                                    onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2 md:col-span-2">
                                <Label className="flex items-center gap-2">
                                    <MapPin size={14} />
                                    Alamat Bisnis
                                </Label>
                                <Textarea
                                    placeholder="Alamat lengkap untuk kop surat"
                                    className="min-h-[80px]"
                                    value={formData.owner_address}
                                    onChange={(e) => setFormData({ ...formData, owner_address: e.target.value })}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Bank Info */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <CreditCard size={20} />
                            Informasi Bank
                        </CardTitle>
                        <CardDescription>
                            Data rekening untuk Invoice dan pembayaran
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label>Nama Bank</Label>
                                <Input
                                    placeholder="BCA, Mandiri, BNI, dll"
                                    value={formData.bank_name}
                                    onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Nomor Rekening</Label>
                                <Input
                                    placeholder="1234567890"
                                    value={formData.bank_account}
                                    onChange={(e) => setFormData({ ...formData, bank_account: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Atas Nama</Label>
                                <Input
                                    placeholder="Nama pemilik rekening"
                                    value={formData.account_holder}
                                    onChange={(e) => setFormData({ ...formData, account_holder: e.target.value })}
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Document Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <FileSignature size={20} />
                            Format Dokumen
                        </CardTitle>
                        <CardDescription>
                            Kustomisasi format penomoran dokumen
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <Label>Format Nomor Invoice</Label>
                            <Input
                                placeholder="INV/{YYYY}/{ID}"
                                value={formData.invoice_format}
                                onChange={(e) => setFormData({ ...formData, invoice_format: e.target.value })}
                            />
                            <p className="text-xs text-gray-400">
                                Variabel: {'{YYYY}'} = Tahun, {'{MM}'} = Bulan, {'{ID}'} = ID Unik
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Save Button */}
                <div className="flex justify-end">
                    <Button
                        type="submit"
                        disabled={loading}
                        className={`min-w-[150px] ${saved ? 'bg-green-500 hover:bg-green-600' : 'btn-champagne'}`}
                    >
                        {loading ? (
                            'Menyimpan...'
                        ) : saved ? (
                            <>
                                <Check size={16} className="mr-2" />
                                Tersimpan!
                            </>
                        ) : (
                            <>
                                <Save size={16} className="mr-2" />
                                Simpan Profil
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    )
}
