import { getAllVendors } from '@/lib/actions/admin'
import { VendorsPageClient } from './vendors-page-client'

export default async function AdminVendorsPage() {
    const vendors = await getAllVendors()

    return <VendorsPageClient vendors={vendors} />
}
