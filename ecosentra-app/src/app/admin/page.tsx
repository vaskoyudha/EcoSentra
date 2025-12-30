import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth-options'
import AdminContent from './AdminContent'

export default async function AdminPage() {
    const session = await getServerSession(authOptions)

    if (!session) {
        redirect('/login')
    }

    // Check if user is admin
    if (session.user?.role !== 'admin') {
        redirect('/')
    }

    return <AdminContent />
}
