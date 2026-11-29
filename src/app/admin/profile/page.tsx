import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import ProfileForm from './ProfileForm'
import AdminPageHeader from '../_components/AdminPageHeader'
import { UserCheck } from 'lucide-react'

async function ProfileLoader() {
  const profile = await prisma.profile.findFirst()

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Profile Settings"
        description="Manage your public biography, contact details, and social identities."
        icon={UserCheck}
      />
      <ProfileForm initialData={profile} />
    </div>
  )
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-zinc-500">Loading profile configuration...</div>
      }
    >
      <ProfileLoader />
    </Suspense>
  )
}
