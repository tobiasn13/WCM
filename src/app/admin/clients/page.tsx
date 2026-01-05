import { getAllClients } from '@/lib/actions/admin'
import { ClientsPageClient } from './clients-page-client'

export default async function AdminClientsPage() {
    const clients = await getAllClients()

    return <ClientsPageClient clients={clients} />
}
