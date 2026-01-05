'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    ChevronLeft, ChevronRight, Calendar as CalendarIcon,
    MapPin, Clock, Users
} from 'lucide-react'
import { formatCurrency } from '@/lib/helpers'
import type { EventCategory } from '@/lib/types'

interface ClientEvent {
    id: string
    name: string
    date: string
    time: string | null
    location: string | null
    category: EventCategory
    package_price: number
}

const categoryColors: Record<EventCategory, string> = {
    Wedding: 'bg-pink-500',
    Engagement: 'bg-purple-500',
    PreWedding: 'bg-blue-500',
    Corporate: 'bg-gray-500',
    Birthday: 'bg-yellow-500',
    Other: 'bg-green-500',
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
]

export function CalendarPageClient({ clients }: { clients: ClientEvent[] }) {
    const today = new Date()
    const [currentMonth, setCurrentMonth] = useState(today.getMonth())
    const [currentYear, setCurrentYear] = useState(today.getFullYear())
    const [selectedDate, setSelectedDate] = useState<string | null>(null)

    // Get events map by date
    const eventsByDate = useMemo(() => {
        const map: Record<string, ClientEvent[]> = {}
        clients.forEach(client => {
            const dateKey = client.date.split('T')[0]
            if (!map[dateKey]) map[dateKey] = []
            map[dateKey].push(client)
        })
        return map
    }, [clients])

    // Get calendar days for current month
    const calendarDays = useMemo(() => {
        const firstDay = new Date(currentYear, currentMonth, 1)
        const lastDay = new Date(currentYear, currentMonth + 1, 0)
        const daysInMonth = lastDay.getDate()
        const startingDay = firstDay.getDay()

        const days: { date: Date | null; events: ClientEvent[] }[] = []

        // Empty cells before first day
        for (let i = 0; i < startingDay; i++) {
            days.push({ date: null, events: [] })
        }

        // Days of the month
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(currentYear, currentMonth, i)
            const dateKey = date.toISOString().split('T')[0]
            days.push({ date, events: eventsByDate[dateKey] || [] })
        }

        return days
    }, [currentMonth, currentYear, eventsByDate])

    // Get events for selected date
    const selectedEvents = useMemo(() => {
        if (!selectedDate) return []
        return eventsByDate[selectedDate] || []
    }, [selectedDate, eventsByDate])

    // Get upcoming events
    const upcomingEvents = useMemo(() => {
        const todayStr = today.toISOString().split('T')[0]
        return clients
            .filter(c => c.date.split('T')[0] >= todayStr)
            .slice(0, 5)
    }, [clients, today])

    function prevMonth() {
        if (currentMonth === 0) {
            setCurrentMonth(11)
            setCurrentYear(currentYear - 1)
        } else {
            setCurrentMonth(currentMonth - 1)
        }
    }

    function nextMonth() {
        if (currentMonth === 11) {
            setCurrentMonth(0)
            setCurrentYear(currentYear + 1)
        } else {
            setCurrentMonth(currentMonth + 1)
        }
    }

    function isToday(date: Date) {
        return date.toDateString() === today.toDateString()
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header>
                <h2 className="text-2xl font-bold text-gray-800">Event Schedule</h2>
                <p className="text-gray-500 text-sm">Your wedding project calendar</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Calendar */}
                <Card className="lg:col-span-2">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-lg">
                            {MONTHS[currentMonth]} {currentYear}
                        </CardTitle>
                        <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={prevMonth}>
                                <ChevronLeft size={20} />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={nextMonth}>
                                <ChevronRight size={20} />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {/* Day headers */}
                        <div className="grid grid-cols-7 gap-1 mb-2">
                            {DAYS.map(day => (
                                <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Calendar grid */}
                        <div className="grid grid-cols-7 gap-1">
                            {calendarDays.map((day, i) => (
                                <div
                                    key={i}
                                    className={`
                    min-h-[80px] p-1 border rounded-lg cursor-pointer transition
                    ${day.date ? 'hover:bg-amber-50 hover:border-amber-200' : 'bg-gray-50'}
                    ${day.date && isToday(day.date) ? 'border-amber-500 bg-amber-50' : 'border-gray-100'}
                    ${selectedDate === day.date?.toISOString().split('T')[0] ? 'ring-2 ring-amber-500' : ''}
                  `}
                                    onClick={() => day.date && setSelectedDate(day.date.toISOString().split('T')[0])}
                                >
                                    {day.date && (
                                        <>
                                            <div className={`text-sm font-medium mb-1 ${isToday(day.date) ? 'text-amber-600' : 'text-gray-700'}`}>
                                                {day.date.getDate()}
                                            </div>
                                            <div className="space-y-0.5">
                                                {day.events.slice(0, 2).map((event, j) => (
                                                    <div
                                                        key={j}
                                                        className={`text-[10px] px-1 py-0.5 rounded truncate text-white ${categoryColors[event.category] || categoryColors.Other}`}
                                                        title={event.name}
                                                    >
                                                        {event.name}
                                                    </div>
                                                ))}
                                                {day.events.length > 2 && (
                                                    <div className="text-[10px] text-gray-400">
                                                        +{day.events.length - 2} more
                                                    </div>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Sidebar - Events */}
                <div className="space-y-6">
                    {/* Selected Date Events */}
                    {selectedDate && (
                        <Card>
                            <CardHeader className="pb-2">
                                <CardTitle className="text-base flex items-center gap-2">
                                    <CalendarIcon size={18} />
                                    {new Date(selectedDate).toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        day: 'numeric',
                                        month: 'long'
                                    })}
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {selectedEvents.length === 0 ? (
                                    <p className="text-sm text-gray-400 text-center py-4">
                                        No events
                                    </p>
                                ) : (
                                    selectedEvents.map(event => (
                                        <Link
                                            key={event.id}
                                            href={`/dashboard/clients/${event.id}`}
                                            className="block p-3 rounded-lg border hover:shadow-md hover:border-amber-200 transition"
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-bold text-gray-800">{event.name}</h4>
                                                <Badge className={`${categoryColors[event.category]} text-white text-[10px]`}>
                                                    {event.category}
                                                </Badge>
                                            </div>
                                            {event.time && (
                                                <p className="text-xs text-gray-500 flex items-center gap-1">
                                                    <Clock size={10} /> {event.time}
                                                </p>
                                            )}
                                            {event.location && (
                                                <p className="text-xs text-gray-500 flex items-center gap-1">
                                                    <MapPin size={10} /> {event.location}
                                                </p>
                                            )}
                                            <p className="text-sm font-medium text-amber-600 mt-2">
                                                {formatCurrency(event.package_price)}
                                            </p>
                                        </Link>
                                    ))
                                )}
                            </CardContent>
                        </Card>
                    )}

                    {/* Upcoming Events */}
                    <Card>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-base flex items-center gap-2">
                                <Users size={18} />
                                Upcoming Events
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {upcomingEvents.length === 0 ? (
                                <p className="text-sm text-gray-400 text-center py-4">
                                    No upcoming events
                                </p>
                            ) : (
                                upcomingEvents.map(event => (
                                    <Link
                                        key={event.id}
                                        href={`/dashboard/clients/${event.id}`}
                                        className="flex justify-between items-center p-2 rounded-lg hover:bg-amber-50 transition"
                                    >
                                        <div>
                                            <p className="font-medium text-sm text-gray-800">{event.name}</p>
                                            <p className="text-xs text-gray-500">
                                                {new Date(event.date).toLocaleDateString('en-US', {
                                                    day: 'numeric',
                                                    month: 'short'
                                                })}
                                                {event.time ? ` • ${event.time}` : ''}
                                            </p>
                                        </div>
                                        <div className={`w-2 h-2 rounded-full ${categoryColors[event.category]}`} />
                                    </Link>
                                ))
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
