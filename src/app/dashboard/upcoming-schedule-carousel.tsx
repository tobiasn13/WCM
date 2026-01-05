'use client'

import React from 'react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { formatShortDate, formatCurrency, calculatePaidAmount } from '@/lib/helpers'
import { MapPin, Tag, CircleDollarSign } from 'lucide-react'

interface UpcomingScheduleCarouselProps {
    clients: any[]
}

export function UpcomingScheduleCarousel({ clients }: UpcomingScheduleCarouselProps) {
    const [emblaRef] = useEmblaCarousel({ loop: true, align: 'start' }, [
        Autoplay({ delay: 3000, stopOnInteraction: false }) // Increased delay slightly for better readability
    ])

    if (clients.length === 0) {
        return <p className="text-gray-400 text-sm italic py-4 px-1">No upcoming schedules</p>
    }

    return (
        <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex touch-pan-y gap-4" style={{ marginLeft: '-0.25rem', paddingRight: '1rem' }}>
                {clients.map((client) => {
                    const paidAmount = calculatePaidAmount(client.payments || [])
                    const isPaid = paidAmount >= (client.package_price || 0)
                    const remaining = (client.package_price || 0) - paidAmount

                    return (
                        <div className="flex-[0_0_85%] sm:flex-[0_0_50%] md:flex-[0_0_35%] lg:flex-[0_0_25%] min-w-0 pl-3" key={client.id}>
                            <Link href={`/dashboard/clients/${client.id}`}>
                                <Card className="hover:border-[var(--champagne-400)] transition-all hover:shadow-md cursor-pointer h-full border-[var(--glass-border)] bg-white/50 backdrop-blur-sm">
                                    <CardContent className="p-4 flex flex-col h-full justify-between gap-3">

                                        {/* Header: Date & Category */}
                                        <div className="flex justify-between items-start">
                                            <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-[var(--champagne-100)] text-[var(--champagne-800)] flex items-center gap-1 shadow-sm">
                                                {formatShortDate(client.date)}
                                            </span>
                                            {client.category && (
                                                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 uppercase tracking-wide">
                                                    {client.category}
                                                </span>
                                            )}
                                        </div>

                                        {/* Main Info */}
                                        <div>
                                            <h4 className="font-bold text-gray-800 text-lg line-clamp-1 mb-1" title={client.name}>
                                                {client.name}
                                            </h4>
                                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                                <MapPin size={12} className="shrink-0" />
                                                <span className="line-clamp-1">{client.location || 'Location not set'}</span>
                                            </div>
                                        </div>

                                        {/* Footer: Financial & Status */}
                                        <div className="pt-3 border-t border-dashed border-gray-200 flex justify-between items-center mt-auto">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-[var(--champagne-700)]">
                                                    {formatCurrency(client.package_price)}
                                                </span>
                                            </div>

                                            <div className={`text-[10px] font-bold px-2 py-1 rounded-full border ${isPaid
                                                ? 'bg-green-50 text-green-700 border-green-200'
                                                : 'bg-amber-50 text-amber-700 border-amber-200'
                                                }`}>
                                                {isPaid ? 'PAID' : 'UNPAID'}
                                            </div>
                                        </div>

                                    </CardContent>
                                </Card>
                            </Link>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
