import { Card, CardContent, CardHeader } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'

export function AuthPageSkeleton() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(11,94,215,0.18),_transparent_32%),linear-gradient(160deg,_#f8fafc_0%,_#eef4ff_44%,_#f8f4ea_100%)] px-4 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="border-white/60 bg-white/78 shadow-2xl shadow-slate-950/5">
          <CardHeader className="gap-4">
            <Skeleton className="h-6 w-28 rounded-full" />
            <Skeleton className="h-14 w-full max-w-2xl" />
            <Skeleton className="h-24 w-full max-w-2xl" />
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            {['hero-1', 'hero-2', 'hero-3'].map(key => (
              <Skeleton className="h-40 w-full rounded-[1.5rem]" key={key} />
            ))}
          </CardContent>
        </Card>

        <Card className="border-slate-900/10 bg-slate-950/96">
          <CardHeader className="gap-4">
            <Skeleton className="h-10 w-full rounded-full" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-12 w-full" />
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Skeleton className="h-24 w-full rounded-[1.5rem]" />
            <Skeleton className="h-24 w-full rounded-[1.5rem]" />
            <Skeleton className="h-11 w-full rounded-full" />
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
