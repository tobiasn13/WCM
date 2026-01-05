'use client'

import { useState, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
    FileBarChart, TrendingUp, TrendingDown, DollarSign,
    Download, Calendar, Users, Receipt
} from 'lucide-react'
import { formatCurrency, calculatePaidAmount } from '@/lib/helpers'

interface ClientWithFinancials {
    id: string
    name: string
    date: string
    package_price: number
    payments: { amount: number; date: string | null }[]
    cost_structures: { name: string; fee: number }[]
}

export function ReportsPageClient({
    clients,
    vendorName
}: {
    clients: ClientWithFinancials[]
    vendorName: string
}) {
    const currentYear = new Date().getFullYear()
    const [selectedYear, setSelectedYear] = useState(currentYear.toString())

    // Get available years from data
    const availableYears = useMemo(() => {
        const years = new Set<number>()
        years.add(currentYear)
        clients.forEach(c => {
            const year = new Date(c.date).getFullYear()
            years.add(year)
        })
        return Array.from(years).sort((a, b) => b - a)
    }, [clients, currentYear])

    // Filter clients by selected year
    const yearClients = useMemo(() => {
        return clients.filter(c => {
            const year = new Date(c.date).getFullYear().toString()
            return year === selectedYear
        })
    }, [clients, selectedYear])

    // Calculate financials
    const financials = useMemo(() => {
        // Total revenue (contract values)
        const totalRevenue = yearClients.reduce((acc, c) => acc + (c.package_price || 0), 0)

        // Total received (actual payments)
        const totalReceived = yearClients.reduce((acc, c) => {
            return acc + calculatePaidAmount(c.payments || [])
        }, 0)

        // Total costs (COGS)
        const totalCosts = yearClients.reduce((acc, c) => {
            const clientCosts = (c.cost_structures || []).reduce((sum, cost) => sum + (cost.fee || 0), 0)
            return acc + clientCosts
        }, 0)

        // Net profit
        const netProfit = totalRevenue - totalCosts

        // Outstanding (unpaid)
        const outstanding = totalRevenue - totalReceived

        // Monthly breakdown
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']
        const monthlyData = months.map((month, index) => {
            const monthClients = yearClients.filter(c => new Date(c.date).getMonth() === index)
            const revenue = monthClients.reduce((acc, c) => acc + (c.package_price || 0), 0)
            const costs = monthClients.reduce((acc, c) => {
                return acc + (c.cost_structures || []).reduce((sum, cost) => sum + (cost.fee || 0), 0)
            }, 0)
            const profit = revenue - costs
            const clientCount = monthClients.length
            return { month, revenue, costs, profit, clientCount }
        })

        return {
            totalRevenue,
            totalReceived,
            totalCosts,
            netProfit,
            outstanding,
            monthlyData,
            clientCount: yearClients.length,
        }
    }, [yearClients])

    const profitMargin = financials.totalRevenue > 0
        ? ((financials.netProfit / financials.totalRevenue) * 100).toFixed(1)
        : '0'

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">Financial Reports</h2>
                    <p className="text-gray-500 text-sm">Income Statement for {vendorName}</p>
                </div>
                <div className="flex gap-2">
                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {availableYears.map((year) => (
                                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Button variant="outline" onClick={() => window.print()}>
                        <Download size={16} className="mr-2" />
                        Print / PDF
                    </Button>
                </div>
            </header>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card className="glass-card border-[var(--glass-border)] bg-gradient-to-br from-white/60 to-[var(--champagne-50)]/60 shadow-sm hover:shadow-md transition-all">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-gray-500 text-lg font-medium">Total Revenue</p>
                            <div className="p-2 bg-[var(--champagne-100)] rounded-full text-[var(--champagne-600)]">
                                <TrendingUp size={24} />
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-[var(--champagne-900)]">{formatCurrency(financials.totalRevenue)}</p>
                        <p className="text-sm text-gray-500 mt-2">{financials.clientCount} projects</p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-[var(--glass-border)] bg-gradient-to-br from-white/60 to-[var(--champagne-50)]/60 shadow-sm hover:shadow-md transition-all">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-gray-500 text-lg font-medium">Total Received</p>
                            <div className="p-2 bg-blue-50/80 rounded-full text-blue-600">
                                <DollarSign size={24} />
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{formatCurrency(financials.totalReceived)}</p>
                        <p className="text-sm text-gray-500 mt-2">
                            Outstanding: <span className="text-amber-600 font-medium">{formatCurrency(financials.outstanding)}</span>
                        </p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-[var(--glass-border)] bg-gradient-to-br from-white/60 to-[var(--champagne-50)]/60 shadow-sm hover:shadow-md transition-all">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-gray-500 text-lg font-medium">Total Costs (COGS)</p>
                            <div className="p-2 bg-red-50/80 rounded-full text-red-500">
                                <TrendingDown size={24} />
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-gray-800">{formatCurrency(financials.totalCosts)}</p>
                        <p className="text-sm text-gray-500 mt-2">Capital & Operational Costs</p>
                    </CardContent>
                </Card>

                <Card className="glass-card border-[var(--glass-border)] bg-gradient-to-br from-[var(--champagne-100)] to-[var(--champagne-200)] shadow-md hover:shadow-lg transition-all border-[var(--champagne-300)]">
                    <CardContent className="p-5">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-[var(--champagne-900)] text-lg font-bold">Net Profit</p>
                            <div className="p-2 bg-white/50 rounded-full text-[var(--champagne-700)] shadow-sm">
                                <FileBarChart size={24} />
                            </div>
                        </div>
                        <p className="text-2xl font-bold text-[var(--champagne-950)]">{formatCurrency(financials.netProfit)}</p>
                        <p className="text-sm text-[var(--champagne-800)] mt-2 font-medium">Margin: {profitMargin}%</p>
                    </CardContent>
                </Card>
            </div>

            {/* Income Statement */}
            <Card className="print:shadow-none">
                <CardHeader className="print:pb-2">
                    <CardTitle className="flex items-center gap-2">
                        <Receipt size={20} />
                        Laporan Laba Rugi (Income Statement)
                    </CardTitle>
                    <CardDescription>Period: January - December {selectedYear}</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div className="flex justify-between items-center py-2 border-b">
                            <span className="font-semibold text-gray-700">REVENUE</span>
                            <span className="font-bold text-lg">{formatCurrency(financials.totalRevenue)}</span>
                        </div>

                        <div className="pl-4 space-y-2 text-sm text-gray-600">
                            <div className="flex justify-between">
                                <span>• Wedding Organizer Services</span>
                                <span>{formatCurrency(financials.totalRevenue)}</span>
                            </div>
                        </div>

                        <Separator />

                        <div className="flex justify-between items-center py-2 border-b">
                            <span className="font-semibold text-gray-700">COST OF GOODS SOLD (COGS)</span>
                            <span className="font-bold text-lg text-red-600">({formatCurrency(financials.totalCosts)})</span>
                        </div>

                        {financials.totalCosts === 0 && (
                            <p className="text-sm text-gray-400 italic pl-4">
                                No cost data available. Input in client detail page.
                            </p>
                        )}

                        <Separator />

                        <div className="flex justify-between items-center py-3 bg-[var(--champagne-50)] rounded-lg px-4">
                            <span className="font-bold text-lg text-[var(--champagne-900)]">NET PROFIT</span>
                            <span className={`font-bold text-2xl ${financials.netProfit >= 0 ? 'text-[var(--champagne-700)]' : 'text-red-600'}`}>
                                {formatCurrency(financials.netProfit)}
                            </span>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Monthly Breakdown */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Calendar size={20} />
                        Monthly Breakdown
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b">
                                    <th className="text-left py-3 px-2">Month</th>
                                    <th className="text-center py-3 px-2">Projects</th>
                                    <th className="text-right py-3 px-2">Revenue</th>
                                    <th className="text-right py-3 px-2">Costs</th>
                                    <th className="text-right py-3 px-2">Profit</th>
                                </tr>
                            </thead>
                            <tbody>
                                {financials.monthlyData.map((data, i) => (
                                    <tr key={i} className="border-b hover:bg-gray-50">
                                        <td className="py-3 px-2 font-medium">{data.month}</td>
                                        <td className="text-center py-3 px-2">
                                            <span className="inline-flex items-center gap-1">
                                                <Users size={12} className="text-gray-400" />
                                                {data.clientCount}
                                            </span>
                                        </td>
                                        <td className="text-right py-3 px-2">{formatCurrency(data.revenue)}</td>
                                        <td className="text-right py-3 px-2 text-red-500">
                                            {data.costs > 0 ? `(${formatCurrency(data.costs)})` : '-'}
                                        </td>
                                        <td className={`text-right py-3 px-2 font-medium ${data.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {formatCurrency(data.profit)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr className="font-bold bg-gray-50">
                                    <td className="py-3 px-2">TOTAL</td>
                                    <td className="text-center py-3 px-2">{financials.clientCount}</td>
                                    <td className="text-right py-3 px-2">{formatCurrency(financials.totalRevenue)}</td>
                                    <td className="text-right py-3 px-2 text-red-500">({formatCurrency(financials.totalCosts)})</td>
                                    <td className={`text-right py-3 px-2 ${financials.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {formatCurrency(financials.netProfit)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
