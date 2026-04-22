import { AuthFormCard } from './AuthFormCard'
import { AuthHero } from './AuthHero'

interface AuthPageProps {
  redirectTo: string
}

export function AuthPage({ redirectTo }: AuthPageProps) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(11,94,215,0.18),_transparent_32%),linear-gradient(160deg,_#f8fafc_0%,_#eef4ff_44%,_#f8f4ea_100%)] px-4 py-10 text-foreground">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <AuthHero />
        <AuthFormCard redirectTo={redirectTo} />
      </div>
    </main>
  )
}
