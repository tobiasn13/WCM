import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency, formatShortDate, calculatePaidAmount, isWithinDays } from '@/lib/helpers'
import { Sparkles, Clock, Lightbulb, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { RevenueChart } from './revenue-chart'
import { UpcomingScheduleCarousel } from './upcoming-schedule-carousel'

export default async function DashboardPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return null

    // Fetch clients with payments
    const { data: clients } = await supabase
        .from('clients')
        .select(`
      *,
      payments (amount)
    `)
        .eq('user_id', user.id)
        .order('date', { ascending: true })

    // Fetch quotations count
    const { count: quotationCount } = await supabase
        .from('quotations')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)

    const allClients = clients || []

    // Calculate total unpaid
    const totalUnpaid = allClients.reduce((acc, client) => {
        const paid = calculatePaidAmount(client.payments || [])
        return acc + (client.package_price - paid)
    }, 0)

    // Get upcoming schedules (next 5)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const upcomingSchedules = allClients
        .filter(c => new Date(c.date) >= today)

    // Clients with no DP
    const clientsNoDP = allClients.filter(c => {
        const paid = calculatePaidAmount(c.payments || [])
        return paid === 0
    }).length

    // Clients within 7 days that are not fully paid
    const clientsH7Unpaid = allClients.filter(c => {
        const remaining = c.package_price - calculatePaidAmount(c.payments || [])
        return isWithinDays(c.date, 7) && remaining > 0
    }).length

    // Calculate monthly data for chart
    // Calculate monthly data for chart
    const currentYear = new Date().getFullYear()
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    const monthlyData = months.map((month, index) => {
        const clientsInMonth = allClients.filter(c => {
            const d = new Date(c.date)
            return d.getMonth() === index && d.getFullYear() === currentYear
        })
        const revenue = clientsInMonth.reduce((acc, curr) => acc + (curr.package_price || 0), 0)
        return {
            month,
            revenue,
            projectCount: clientsInMonth.length
        }
    })

    const maxRevenue = Math.max(...monthlyData.map(d => d.revenue)) || 1000000

    // Fetch vendor profile for greeting
    // Fetch vendor profile for greeting
    const { data: vendorProfile } = await supabase
        .from('vendor_profiles')
        .select('owner_name, name')
        .eq('user_id', user.id)
        .single()

    const name = vendorProfile?.owner_name || vendorProfile?.name || user.email || 'Guest'
    // Split by space, dot, or @ (for email fallback case)
    const rawFirstName = name.split(/[ .@]/)[0]
    const firstName = rawFirstName.charAt(0).toUpperCase() + rawFirstName.slice(1).toLowerCase()

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header>
                <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
                <p className="text-gray-500 text-sm">Welcome back, {firstName}!</p>
            </header>

            {/* Business Insights */}
            <Card className="glass-card border-[var(--glass-border)] bg-gradient-to-br from-white/40 to-[var(--champagne-50)]/40 mb-6">
                <CardHeader>
                    <div className="flex items-start gap-4">
                        <div className="bg-[var(--champagne-100)] p-3 rounded-full text-[var(--primary)] shadow-sm">
                            <Lightbulb size={24} />
                        </div>
                        <div>
                            <CardTitle className="text-[var(--champagne-900)]">Business Insight</CardTitle>
                            <CardDescription>Things requiring your attention</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="glass-card-strong p-4 rounded-xl border-[var(--glass-border)] flex items-center gap-4">
                            <span className="text-4xl font-bold text-red-500">{clientsNoDP}</span>
                            <div>
                                <p className="text-xs text-gray-800 font-medium">Unpaid Booking Fee</p>
                                <p className="text-[10px] text-gray-500 mt-0.5">Requires initial payment confirmation</p>
                            </div>
                        </div>
                        <div className="glass-card-strong p-4 rounded-xl border-[var(--glass-border)] flex items-center gap-4">
                            <span className="text-4xl font-bold text-[var(--champagne-600)]">{clientsH7Unpaid}</span>
                            <div>
                                <p className="text-xs text-gray-800 font-medium">Due within 7 Days</p>
                                <p className="text-[10px] text-gray-500 mt-0.5">Send final invoice immediately</p>
                            </div>
                        </div>
                        <div className="glass-card-strong p-4 rounded-xl border-[var(--glass-border)] flex items-center gap-4">
                            <span className="text-4xl font-bold gradient-text">{quotationCount || 0}</span>
                            <div>
                                <p className="text-xs text-gray-800 font-medium">Total Quotations</p>
                                <p className="text-[10px] text-gray-500 mt-0.5">Potential new clients (Follow up)</p>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Top Cards */}
            {/* Top Cards Section */}
            <div className="space-y-4">
                {/* AI Financial Note - Compact Horizontal */}
                <Card className="relative overflow-hidden bg-gradient-to-r from-[var(--champagne-400)] to-[var(--champagne-500)] text-[var(--champagne-950)] border-0 shadow-md">
                    {/* Dotted Pattern Overlay */}
                    <div className="absolute inset-0 bg-[radial-gradient(#594a36_1.5px,transparent_1.5px)] [background-size:20px_20px] opacity-10 pointer-events-none" />

                    <CardContent className="relative py-2 px-4 flex items-center justify-between h-14">
                        <div className="flex items-center gap-3">
                            <div className="p-1.5 bg-white/20 rounded-full backdrop-blur-sm">
                                <Sparkles size={20} className="text-[var(--champagne-900)]" />
                            </div>
                            <div className="flex items-baseline gap-2">
                                <p className="text-xs uppercase font-bold tracking-wider text-[var(--champagne-900)]">AI Financial Note</p>
                                <p className="text-2xl font-bold text-[var(--champagne-900)] leading-none translate-y-[1px]">{formatCurrency(totalUnpaid)}</p>
                            </div>
                        </div>
                        <p className="text-xs font-medium bg-white/20 px-2 py-0.5 rounded-full backdrop-blur-sm">
                            Potential Revenue
                        </p>
                    </CardContent>
                </Card>

                {/* Upcoming Schedule - Individual Compact Cards */}
                <div>
                    <div className="flex items-center gap-2 mb-3 text-gray-500 px-1">
                        <Clock size={16} />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--champagne-800)]">
                            Upcoming Schedule
                        </h3>
                    </div>

                    <UpcomingScheduleCarousel clients={upcomingSchedules} />
                </div>
            </div>

            {/* Revenue Chart */}
            <Card className="glass-card border-[var(--glass-border)]">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <TrendingUp size={20} className="text-[var(--primary)]" />
                        <span className="gradient-text">Revenue Trend {currentYear}</span>
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <RevenueChart data={monthlyData} />
                </CardContent>
            </Card>
        </div>
    )
}
