'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import {
    ChevronLeft, Clock, MessageCircle, FileSignature, Trash2,
    Package, Plus, CreditCard, ListTodo, Check, Download,
    Receipt, FileText, Printer
} from 'lucide-react'
import {
    updateClient, deleteClient, addPayment, deletePayment,
    addClientItem, updateClientItem, deleteClientItem,
    addTodo, toggleTodo, deleteTodo, addNote, deleteNote
} from '@/lib/actions/clients'
import { formatCurrency, formatDate, formatWALink, calculatePaidAmount } from '@/lib/helpers'
import { generateInvoiceHTML, generateReceiptHTML, generateMOUHTML, printDocument } from '@/lib/documents'
import type { Client, Payment, ClientItem, ClientTodo, ClientNote, Package as PackageType, VendorProfile } from '@/lib/types'

interface ClientDetailProps {
    client: Client & {
        payments: Payment[]
        client_items: ClientItem[]
        client_todos: ClientTodo[]
        client_notes: ClientNote[]
    }
    packages: PackageType[]
    vendorProfile: VendorProfile | null
}

export function ClientDetailClient({ client, packages, vendorProfile }: ClientDetailProps) {
    const router = useRouter()
    const [newPayment, setNewPayment] = useState({ amount: '', note: '', date: '' })
    const [showTodoForm, setShowTodoForm] = useState(false)
    const [newTodo, setNewTodo] = useState({ text: '', date: '' })
    const [showNoteForm, setShowNoteForm] = useState(false)
    const [newNote, setNewNote] = useState({ title: '', content: '', date: '' })
    const [showImportModal, setShowImportModal] = useState(false)

    const paid = calculatePaidAmount(client.payments || [])
    const remaining = client.package_price - paid
    const itemsTotal = (client.client_items || []).reduce((acc, item) => acc + (item.price * item.qty), 0)

    async function handleAddPayment() {
        if (!newPayment.amount) return
        await addPayment({
            client_id: client.id,
            amount: parseInt(newPayment.amount),
            note: newPayment.note || undefined,
            date: newPayment.date || undefined,
        })
        setNewPayment({ amount: '', note: '', date: '' })
        router.refresh()
    }

    async function handleDeletePayment(id: string) {
        await deletePayment(id, client.id)
        router.refresh()
    }

    async function handleAddItem() {
        await addClientItem(client.id, { name: 'New Item', price: 0, qty: 1 })
        router.refresh()
    }

    async function handleUpdateItem(id: string, data: Partial<ClientItem>) {
        await updateClientItem(id, client.id, data)
        router.refresh()
    }

    async function handleDeleteItem(id: string) {
        await deleteClientItem(id, client.id)
        router.refresh()
    }

    async function handleImportPackage(pkg: PackageType) {
        await addClientItem(client.id, {
            name: `${pkg.name}\n${pkg.description || ''}`,
            price: pkg.price,
            qty: 1
        })
        setShowImportModal(false)
        router.refresh()
    }

    async function handleAddTodo() {
        if (!newTodo.text) return
        await addTodo(client.id, { text: newTodo.text })
        setNewTodo({ text: '', date: '' })
        setShowTodoForm(false)
        router.refresh()
    }

    async function handleToggleTodo(id: string, completed: boolean) {
        await toggleTodo(id, client.id, !completed)
        router.refresh()
    }

    async function handleDeleteTodo(id: string) {
        await deleteTodo(id, client.id)
        router.refresh()
    }

    async function handleAddNote() {
        if (!newNote.title) return
        await addNote(client.id, {
            title: newNote.title,
            content: newNote.content || undefined,
            date: newNote.date || undefined
        })
        setNewNote({ title: '', content: '', date: '' })
        setShowNoteForm(false)
        router.refresh()
    }

    async function handleDeleteNote(id: string) {
        await deleteNote(id, client.id)
        router.refresh()
    }

    async function handleUpdatePackagePrice() {
        await updateClient(client.id, { package_price: itemsTotal })
        router.refresh()
    }

    async function handleDeleteClient() {
        if (confirm('Are you sure you want to delete this client?')) {
            await deleteClient(client.id)
            router.push('/dashboard/clients')
        }
    }

    // Document Generation
    function handlePrintInvoice() {
        const html = generateInvoiceHTML({
            invoiceNumber: `INV/${new Date().getFullYear()}/${client.id.slice(0, 8).toUpperCase()}`,
            invoiceDate: new Date().toLocaleDateString('id-ID'),
            vendorName: vendorProfile?.name || 'Vendor',
            vendorAddress: vendorProfile?.owner_address || '',
            vendorLogo: vendorProfile?.logo || '',
            bankName: vendorProfile?.bank_name || '',
            bankAccount: vendorProfile?.bank_account || '',
            accountHolder: vendorProfile?.account_holder || '',
            clientName: client.name,
            clientPhone: client.phone || undefined,
            eventDate: formatDate(client.date),
            eventLocation: client.location || undefined,
            items: (client.client_items || []).map(i => ({ name: i.name, price: i.price, qty: i.qty })),
            payments: (client.payments || []).map(p => ({ amount: p.amount, date: p.date ? formatDate(p.date) : undefined, note: p.note || undefined })),
            packagePrice: client.package_price,
        })
        printDocument(html)
    }

    function handlePrintReceipt(payment: Payment) {
        const html = generateReceiptHTML({
            receiptNumber: `REC/${new Date().getFullYear()}/${payment.id.slice(0, 8).toUpperCase()}`,
            receiptDate: payment.date ? formatDate(payment.date) : new Date().toLocaleDateString('id-ID'),
            vendorName: vendorProfile?.name || 'Vendor',
            vendorAddress: vendorProfile?.owner_address || '',
            ownerName: vendorProfile?.owner_name || '',
            clientName: client.name,
            amount: payment.amount,
            paymentNote: payment.note || '',
            paymentFor: `Wedding Organizer Services - ${client.name}`,
        })
        printDocument(html)
    }

    function handlePrintMOU() {
        const html = generateMOUHTML({
            vendorName: vendorProfile?.name || 'Vendor',
            vendorAddress: vendorProfile?.owner_address || '',
            ownerName: vendorProfile?.owner_name || '',
            clientName: client.name,
            eventDate: formatDate(client.date),
            eventLocation: client.location || '',
            packagePrice: client.package_price,
            items: (client.client_items || []).map(i => ({ name: i.name, price: i.price, qty: i.qty })),
            signDate: new Date().toISOString(),
        })
        printDocument(html)
    }

    return (
        <div className="space-y-6 pb-24 animate-in fade-in duration-500">
            {/* Back Button */}
            <Link href="/dashboard/clients" className="inline-flex items-center text-gray-500 hover:text-gray-800">
                <ChevronLeft size={20} />
                Back
            </Link>

            {/* Header */}
            <Card className="border-0 shadow-md bg-gradient-to-r from-[var(--champagne-400)] to-[var(--champagne-100)]">
                <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                        <div>
                            <h1 className="text-3xl font-bold text-[var(--champagne-900)]">{client.name}</h1>
                            <p className="text-sm text-[var(--champagne-800)] flex items-center gap-2 mt-1">
                                <Clock size={14} />
                                {formatDate(client.date)} • {client.time || '-'}
                            </p>
                            <p className="text-sm text-[var(--champagne-800)] mt-1 ml-6">{client.location || '-'}</p>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            {client.phone && (
                                <Button
                                    variant="default"
                                    className="bg-green-500 hover:bg-green-600 shadow-sm"
                                    onClick={() => window.open(formatWALink(client.phone), '_blank')}
                                >
                                    <MessageCircle size={18} className="mr-2" />
                                    WhatsApp
                                </Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={handleDeleteClient} className="border border-[var(--champagne-900)] bg-transparent text-[var(--champagne-900)] hover:bg-[var(--champagne-900)] hover:text-white shadow-sm">
                                <Trash2 size={18} />
                            </Button>
                        </div>
                    </div>

                    {/* Document Buttons */}
                    <div className="flex gap-2 flex-wrap pt-4 border-t border-[var(--champagne-300)]">
                        <Button variant="outline" size="sm" onClick={handlePrintInvoice} className="bg-white/50 border-[var(--champagne-300)] hover:bg-white text-[var(--champagne-900)]">
                            <FileText size={14} className="mr-1" />
                            Invoice
                        </Button>
                        <Button variant="outline" size="sm" onClick={handlePrintMOU} className="bg-white/50 border-[var(--champagne-300)] hover:bg-white text-[var(--champagne-900)]">
                            <FileSignature size={14} className="mr-1" />
                            MOU
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Top Section: Items & Payments */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Items/Services */}
                <div className="lg:col-span-2">
                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Package size={20} />
                                Package & Services
                            </CardTitle>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => setShowImportModal(true)}>
                                    <Download size={14} className="mr-1" />
                                    Import
                                </Button>
                                <Button size="sm" onClick={handleAddItem} className="bg-[var(--champagne-500)] hover:bg-[var(--champagne-600)] text-white">
                                    <Plus size={14} className="mr-1" />
                                    Item
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                {(client.client_items || []).map((item) => (
                                    <div key={item.id} className="flex gap-2 items-start p-3 bg-gray-50 rounded-lg">
                                        <Textarea
                                            className="flex-1 min-h-[60px] text-sm resize-y"
                                            value={item.name}
                                            onChange={(e) => handleUpdateItem(item.id, { name: e.target.value })}
                                        />
                                        <Input
                                            type="number"
                                            className="w-20 text-right"
                                            value={item.qty}
                                            onChange={(e) => handleUpdateItem(item.id, { qty: parseInt(e.target.value) || 1 })}
                                        />
                                        <Input
                                            type="number"
                                            className="w-28 text-right"
                                            value={item.price}
                                            onChange={(e) => handleUpdateItem(item.id, { price: parseInt(e.target.value) || 0 })}
                                        />
                                        <div className="w-28 text-right font-medium text-gray-700 py-2">
                                            {formatCurrency(item.price * item.qty)}
                                        </div>
                                        <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDeleteItem(item.id)}>
                                            <Trash2 size={16} />
                                        </Button>
                                    </div>
                                ))}
                                {(client.client_items || []).length === 0 && (
                                    <p className="text-center text-gray-400 py-4">No service items yet</p>
                                )}
                            </div>

                            <div className="mt-4 pt-4 border-t flex justify-between items-center">
                                <div className="text-sm text-gray-600">
                                    Total Breakdown: <span className="font-bold text-gray-900">{formatCurrency(itemsTotal)}</span>
                                </div>
                                {itemsTotal !== client.package_price && (
                                    <Button size="sm" variant="outline" onClick={handleUpdatePackagePrice}>
                                        <Check size={14} className="mr-1" />
                                        Update Contract Value
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Payments */}
                <div>
                    <Card className="h-full">
                        <CardHeader className="flex flex-row items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <CreditCard size={20} />
                                Payments
                            </CardTitle>
                            <div className="text-right">
                                <p className="text-xs text-gray-500">Contract Value</p>
                                <p className="font-bold text-lg">{formatCurrency(client.package_price)}</p>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 mb-4">
                                {(client.payments || []).map((p) => (
                                    <div key={p.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                                        <div>
                                            <p className="font-bold">{formatCurrency(p.amount)}</p>
                                            <p className="text-xs text-gray-500">{p.date ? formatDate(p.date) : '-'} • {p.note || '-'}</p>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button variant="ghost" size="icon" className="text-[var(--champagne-600)] hover:text-[var(--champagne-700)] hover:bg-[var(--champagne-100)]" onClick={() => handlePrintReceipt(p)} title="Print Receipt">
                                                <Receipt size={16} />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDeletePayment(p.id)}>
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="bg-gray-50 p-4 rounded-lg border border-dashed">
                                <p className="text-xs font-bold text-gray-500 uppercase mb-2">Payment Input</p>
                                <div className="grid grid-cols-1 gap-2">
                                    <Input type="date" value={newPayment.date} onChange={(e) => setNewPayment({ ...newPayment, date: e.target.value })} />
                                    <Input type="number" placeholder="Amount (Rp)" value={newPayment.amount} onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })} />
                                    <Input placeholder="Note/Description" value={newPayment.note} onChange={(e) => setNewPayment({ ...newPayment, note: e.target.value })} />
                                    <Button onClick={handleAddPayment} className="w-full bg-[var(--champagne-500)] hover:bg-[var(--champagne-600)] text-white">
                                        <Plus size={16} className="mr-2" />
                                        Add Payment
                                    </Button>
                                </div>
                            </div>

                            <div className="mt-4 pt-4 border-t flex justify-between">
                                <span className="text-gray-600">Paid:</span>
                                <span className="font-bold text-green-600">{formatCurrency(paid)}</span>
                            </div>
                            <div className="flex justify-between mt-1">
                                <span className="text-gray-600">Remaining:</span>
                                <span className={`font-bold ${remaining > 0 ? 'text-red-500' : 'text-green-600'}`}>
                                    {formatCurrency(remaining)}
                                </span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Bottom Section: Tasks & Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Tasks */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <ListTodo size={18} />
                            Tasks (To-Do)
                        </CardTitle>
                        <Button size="sm" variant="default" className="bg-[var(--champagne-500)] hover:bg-[var(--champagne-600)] text-white text-xs" onClick={() => setShowTodoForm(!showTodoForm)}>
                            + Task
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Todo Form */}
                        {showTodoForm && (
                            <div className="p-3 bg-gray-50 rounded-lg space-y-2 animate-in slide-in-from-top-2">
                                <Input placeholder="Task name..." value={newTodo.text} onChange={(e) => setNewTodo({ ...newTodo, text: e.target.value })} />
                                <Button className="w-full bg-[var(--champagne-500)] hover:bg-[var(--champagne-600)] text-white" size="sm" onClick={handleAddTodo}>Save</Button>
                            </div>
                        )}

                        {/* Todos */}
                        <div className="space-y-2">
                            {(client.client_todos || []).length === 0 && !showTodoForm && (
                                <p className="text-center text-gray-400 py-4 text-sm">No tasks yet</p>
                            )}
                            {(client.client_todos || []).map((todo) => (
                                <div key={todo.id} className="flex items-center gap-2 p-2 border rounded-lg">
                                    <button
                                        className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${todo.completed ? 'bg-[var(--champagne-500)] border-[var(--champagne-500)] text-white' : 'border-gray-300 hover:border-[var(--champagne-300)]'}`}
                                        onClick={() => handleToggleTodo(todo.id, todo.completed)}
                                    >
                                        {todo.completed && <Check size={12} />}
                                    </button>
                                    <span className={`flex-1 text-sm ${todo.completed ? 'line-through text-gray-400' : ''}`}>
                                        {todo.text}
                                    </span>
                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-red-400" onClick={() => handleDeleteTodo(todo.id)}>
                                        <Trash2 size={12} />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                {/* Notes */}
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="flex items-center gap-2 text-base">
                            <FileText size={18} />
                            Notes
                        </CardTitle>
                        <Button size="sm" variant="outline" className="text-xs" onClick={() => setShowNoteForm(!showNoteForm)}>
                            + Note
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Note Form */}
                        {showNoteForm && (
                            <div className="p-3 bg-yellow-50 rounded-lg space-y-2 animate-in slide-in-from-top-2">
                                <Input placeholder="Note title..." value={newNote.title} onChange={(e) => setNewNote({ ...newNote, title: e.target.value })} />
                                <Input type="date" value={newNote.date} onChange={(e) => setNewNote({ ...newNote, date: e.target.value })} />
                                <Textarea placeholder="Content..." className="min-h-[80px]" value={newNote.content} onChange={(e) => setNewNote({ ...newNote, content: e.target.value })} />
                                <Button className="w-full bg-[var(--champagne-500)] hover:bg-[var(--champagne-600)] text-white" size="sm" onClick={handleAddNote}>Save</Button>
                            </div>
                        )}

                        {/* Notes */}
                        <div className="space-y-2">
                            {(client.client_notes || []).length === 0 && !showNoteForm && (
                                <p className="text-center text-gray-400 py-4 text-sm">No notes yet</p>
                            )}
                            {(client.client_notes || []).map((note) => (
                                <div key={note.id} className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg relative group">
                                    <div className="flex justify-between items-start">
                                        <h5 className="font-bold text-sm">{note.title}</h5>
                                        {note.date && (
                                            <span className="text-[10px] text-gray-500 font-medium bg-yellow-100 px-1.5 py-0.5 rounded-full">
                                                {formatDate(note.date)}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-600 mt-1 whitespace-pre-line">{note.content}</p>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="absolute top-2 right-2 h-6 w-6 text-red-400 opacity-0 group-hover:opacity-100"
                                        onClick={() => handleDeleteNote(note.id)}
                                    >
                                        <Trash2 size={12} />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Import Modal */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white p-6 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-xl">Import from Pricelist</h3>
                            <Button variant="ghost" onClick={() => setShowImportModal(false)}>×</Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {packages.length === 0 ? (
                                <p className="col-span-full text-center text-gray-400 py-8">No packages in Pricelist</p>
                            ) : (
                                packages.map((pkg) => (
                                    <div
                                        key={pkg.id}
                                        className="border border-[var(--champagne-200)] rounded-xl p-4 cursor-pointer hover:shadow-lg hover:border-[var(--champagne-400)] transition bg-[var(--champagne-50)]/50"
                                        onClick={() => handleImportPackage(pkg)}
                                    >
                                        <h4 className="font-bold text-[var(--champagne-900)]">{pkg.name}</h4>
                                        <p className="text-lg font-bold text-gray-800 my-2">{formatCurrency(pkg.price)}</p>
                                        <p className="text-xs text-gray-600 line-clamp-3">{pkg.description}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
