import { getAdminStats } from '@/lib/actions/admin'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, UserCog, ClipboardList, TrendingUp } from 'lucide-react'

export default async function AdminDashboardPage() {
    const stats = await getAdminStats()

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header>
                <h2 className="text-2xl font-bold text-white">Admin Dashboard</h2>
                <p className="text-gray-400 text-sm">Overview sistem WCM</p>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gray-800 border-gray-700">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardDescription className="text-gray-400">Total Vendors</CardDescription>
                            <div className="p-2 rounded-lg bg-purple-500/20">
                                <UserCog size={20} className="text-purple-400" />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold text-white">{stats.vendors}</p>
                        <p className="text-xs text-gray-500 mt-1">Vendor terdaftar</p>
                    </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardDescription className="text-gray-400">Total Clients</CardDescription>
                            <div className="p-2 rounded-lg bg-blue-500/20">
                                <Users size={20} className="text-blue-400" />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold text-white">{stats.clients}</p>
                        <p className="text-xs text-gray-500 mt-1">Klien di seluruh vendor</p>
                    </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-700">
                    <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                            <CardDescription className="text-gray-400">Total Quotations</CardDescription>
                            <div className="p-2 rounded-lg bg-green-500/20">
                                <ClipboardList size={20} className="text-green-400" />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-4xl font-bold text-white">{stats.quotations}</p>
                        <p className="text-xs text-gray-500 mt-1">Quotation dibuat</p>
                    </CardContent>
                </Card>
            </div>

            {/* Info Card */}
            <Card className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-purple-700/50">
                <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                        <TrendingUp size={20} />
                        Tentang Admin Panel
                    </CardTitle>
                </CardHeader>
                <CardContent className="text-gray-300 text-sm space-y-2">
                    <p>Selamat datang di Admin Panel Wedding Client Management (WCM).</p>
                    <p>Di sini Anda dapat:</p>
                    <ul className="list-disc list-inside space-y-1 text-gray-400">
                        <li>Melihat semua vendor yang terdaftar</li>
                        <li>Melihat semua klien dari semua vendor</li>
                        <li>Mengelola akun vendor (hapus, jadikan admin)</li>
                        <li>Memonitor aktivitas sistem</li>
                    </ul>
                </CardContent>
            </Card>
        </div>
    )
}
