import type { TaxYearRecord } from '../types'
import { useNavigate } from '@tanstack/react-router'

import { startTransition, useState } from 'react'

import { authClient } from '@/shared/lib/auth-client'
import { DashboardHeader } from './DashboardHeader'
import { TaxYearCreateForm } from './TaxYearCreateForm'

import { TaxYearWorkspaceList } from './TaxYearWorkspaceList'

interface DashboardPageProps {
  taxYears: TaxYearRecord[]
  userEmail: string
  userName: string
}

export function DashboardPage({
  taxYears: initialTaxYears,
  userEmail,
  userName,
}: DashboardPageProps) {
  const navigate = useNavigate()
  const [taxYears, setTaxYears] = useState(initialTaxYears)
  const [isSigningOut, setIsSigningOut] = useState(false)

  function handleCreated(record: TaxYearRecord) {
    startTransition(() => {
      setTaxYears(current => [record, ...current])
    })
  }

  async function handleSignOut() {
    setIsSigningOut(true)

    await authClient.signOut()
    await navigate({ to: '/login' })
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#eff4ff_0%,_#f8f4ea_38%,_#ffffff_100%)] px-4 py-8 text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <DashboardHeader
          isSigningOut={isSigningOut}
          onSignOut={() => void handleSignOut()}
          userEmail={userEmail}
          userName={userName}
        />

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <TaxYearCreateForm onCreated={handleCreated} />
          <TaxYearWorkspaceList taxYears={taxYears} />
        </div>
      </div>
    </main>
  )
}
