'use client'

import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
    LabelList
} from 'recharts'
import { formatCurrency } from '@/lib/helpers'

interface RevenueChartProps {
    data: {
        month: string
        revenue: number
        projectCount: number
    }[]
}

const CustomLabel = (props: any) => {
    const { x, y, value, index, data } = props
    const projectCount = data && data[index] ? data[index].projectCount : 0

    if (value === 0) return null

    return (
        <text
            x={x}
            y={y}
            dy={-10}
            fill="#666"
            fontSize={10}
            textAnchor="middle"
        >
            {projectCount} Projects
        </text>
    )
}

export function RevenueChart({ data }: RevenueChartProps) {
    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                    data={data}
                    margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
                >
                    <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="var(--champagne-500)" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="var(--champagne-500)" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--champagne-200)" />
                    <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#888', fontSize: 12 }}
                        dy={10}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#888', fontSize: 12 }}
                        tickFormatter={(value) => `Rp ${value / 1000000}M`}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid var(--champagne-200)',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                        }}
                        formatter={(value: number | undefined) => [formatCurrency(value || 0), 'Revenue']}
                        labelStyle={{ color: '#666', marginBottom: '0.5rem' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="revenue"
                        stroke="var(--champagne-600)"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorRevenue)"
                    >
                        <LabelList dataKey="revenue" content={<CustomLabel data={data} />} />
                    </Area>
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}
