import { Card, CardContent, CardHeader } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'

export function DashboardPageSkeleton() {
  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,_#eff4ff_0%,_#f8f4ea_38%,_#ffffff_100%)] px-4 py-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <Card className="border-white/60 bg-white/82 shadow-2xl shadow-slate-950/5">
          <CardHeader className="gap-4">
            <div className="flex items-center gap-4">
              <Skeleton className="size-14 rounded-full" />
              <div className="flex w-full flex-col gap-3">
                <Skeleton className="h-6 w-40 rounded-full" />
                <Skeleton className="h-14 w-full max-w-2xl" />
              </div>
            </div>
            <Skeleton className="h-24 w-full max-w-3xl" />
          </CardHeader>
        </Card>

        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col gap-6">
            <Card className="bg-white/88">
              <CardHeader className="gap-3">
                <Skeleton className="h-6 w-36 rounded-full" />
                <Skeleton className="h-8 w-2/3" />
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-11 w-full rounded-full" />
              </CardContent>
            </Card>

            <Card className="bg-white/88">
              <CardHeader className="gap-3">
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-8 w-2/3" />
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <Skeleton className="h-24 w-full rounded-[1.5rem]" />
                <Skeleton className="h-24 w-full rounded-[1.5rem]" />
                <Skeleton className="h-11 w-full rounded-full" />
              </CardContent>
            </Card>
          </div>

          <Card className="bg-slate-950">
            <CardHeader className="gap-3">
              <Skeleton className="h-6 w-32 rounded-full" />
              <Skeleton className="h-8 w-2/3" />
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {['workspace-1', 'workspace-2'].map(key => (
                <Skeleton className="h-48 w-full rounded-[1.5rem]" key={key} />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
