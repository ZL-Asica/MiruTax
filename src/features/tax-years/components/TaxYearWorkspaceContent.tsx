import type { TaxYearRecord } from '../types'
import type { TaxAdjustmentRecord } from '@/features/credits/types'
import type { IncomeEventRecord } from '@/features/income/types'
import type { TaxProfileRecord } from '@/features/profile/types'
import type { ProjectionSummary } from '@/features/projections/types'
import type { ResidencyPeriodRecord } from '@/features/residency/types'
import type { TaxPaymentRecord } from '@/features/tax-payments/types'
import type {
  WorkspaceDashboardModel,
  WorkspaceSectionId,
} from '@/features/tax-years/lib/workspace-dashboard'

import { TaxAdjustmentsCard } from '@/features/credits/components/TaxAdjustmentsCard'
import { IncomeLedgerCard } from '@/features/income/components/IncomeLedgerCard'
import { TaxProfileCard } from '@/features/profile/components/TaxProfileCard'
import { ResidencyTimelineCard } from '@/features/residency/components/ResidencyTimelineCard'
import { TaxPaymentsCard } from '@/features/tax-payments/components/TaxPaymentsCard'
import {
  SectionHeader,
  TaxYearWorkspaceFilingSection,
  TaxYearWorkspaceOverviewSection,
  TaxYearWorkspaceReviewSection,
} from './TaxYearWorkspaceStatusSections'

interface TaxYearWorkspaceContentProps {
  normalizedSection: WorkspaceSectionId
  taxYear: TaxYearRecord
  profile: TaxProfileRecord | null | undefined
  residencyPeriods: ResidencyPeriodRecord[]
  incomeEvents: IncomeEventRecord[]
  taxPayments: TaxPaymentRecord[]
  taxAdjustments: TaxAdjustmentRecord[]
  projection: ProjectionSummary
  timelineWarnings: string[]
  dashboard: WorkspaceDashboardModel
  onSectionChange: (section: WorkspaceSectionId) => void
  onProfileSaved: (profile: TaxProfileRecord) => void
  onResidencyCreated: (record: ResidencyPeriodRecord) => void
  onResidencyUpdated: (record: ResidencyPeriodRecord) => void
  onResidencyDeleted: (recordId: string) => void
  onIncomeCreated: (record: IncomeEventRecord) => void
  onIncomeUpdated: (record: IncomeEventRecord) => void
  onIncomeDeleted: (recordId: string) => void
  onPaymentCreated: (record: TaxPaymentRecord) => void
  onPaymentUpdated: (record: TaxPaymentRecord) => void
  onPaymentDeleted: (recordId: string) => void
  onAdjustmentCreated: (record: TaxAdjustmentRecord) => void
  onAdjustmentUpdated: (record: TaxAdjustmentRecord) => void
  onAdjustmentDeleted: (recordId: string) => void
}

export function TaxYearWorkspaceContent({
  normalizedSection,
  taxYear,
  profile,
  residencyPeriods,
  incomeEvents,
  taxPayments,
  taxAdjustments,
  projection,
  timelineWarnings,
  dashboard,
  onSectionChange,
  onProfileSaved,
  onResidencyCreated,
  onResidencyUpdated,
  onResidencyDeleted,
  onIncomeCreated,
  onIncomeUpdated,
  onIncomeDeleted,
  onPaymentCreated,
  onPaymentUpdated,
  onPaymentDeleted,
  onAdjustmentCreated,
  onAdjustmentUpdated,
  onAdjustmentDeleted,
}: TaxYearWorkspaceContentProps) {
  switch (normalizedSection) {
    case 'overview':
      return (
        <TaxYearWorkspaceOverviewSection
          dashboard={dashboard}
          incomeEvents={incomeEvents}
          onSectionChange={onSectionChange}
          projection={projection}
          taxAdjustments={taxAdjustments}
        />
      )
    case 'personal-info':
      return (
        <div className="space-y-5">
          <SectionHeader
            description="Store filing status, federal tax identity, visa context, and the residency timeline that drives state defaults for this filing year."
            title="Personal information"
          />
          <TaxProfileCard
            onSaved={onProfileSaved}
            profile={profile}
            taxYearId={taxYear.id}
          />
          <ResidencyTimelineCard
            onCreated={onResidencyCreated}
            onDeleted={onResidencyDeleted}
            onUpdated={onResidencyUpdated}
            periods={residencyPeriods}
            taxYearId={taxYear.id}
            taxYearNumber={taxYear.year}
          />
        </div>
      )
    case 'income':
      return (
        <div className="space-y-5">
          <SectionHeader
            description="Add and maintain dated income rows so the estimate and review trail remain audit-friendly."
            title="Income"
          />
          <IncomeLedgerCard
            incomeEvents={incomeEvents}
            onCreated={onIncomeCreated}
            onDeleted={onIncomeDeleted}
            onUpdated={onIncomeUpdated}
            profile={profile}
            residencyPeriods={residencyPeriods}
            taxYearId={taxYear.id}
            taxYearNumber={taxYear.year}
          />
        </div>
      )
    case 'adjustments':
      return (
        <div className="space-y-5">
          <SectionHeader
            description="Track deductions and non-credit adjustments that reduce taxable income or otherwise change the estimate."
            title="Deductions & adjustments"
          />
          <TaxAdjustmentsCard
            allowedKinds={['deduction', 'adjustment']}
            defaultKind="deduction"
            description="Keep deduction and adjustment rows here so the taxable-income side of the estimate stays organized."
            emptyDescription="Add deduction or adjustment entries such as HSA deductions or manual taxable-income corrections."
            emptyTitle="No deduction or adjustment entries yet"
            onCreated={onAdjustmentCreated}
            onDeleted={onAdjustmentDeleted}
            onUpdated={onAdjustmentUpdated}
            submitLabel="Add deduction"
            taxAdjustments={taxAdjustments}
            taxYearId={taxYear.id}
            taxYearNumber={taxYear.year}
            title="Deductions & adjustments"
          />
        </div>
      )
    case 'credits':
      return (
        <div className="space-y-5">
          <SectionHeader
            description="Track credits and manual overrides that change liability dollar-for-dollar."
            title="Credits"
          />
          <TaxAdjustmentsCard
            allowedKinds={['credit', 'manual-override']}
            defaultKind="credit"
            description="Use this section for credit rows and manual overrides that directly change the estimated liability."
            emptyDescription="Add credits or manual overrides when the base estimate needs a direct liability reduction."
            emptyTitle="No credit entries yet"
            onCreated={onAdjustmentCreated}
            onDeleted={onAdjustmentDeleted}
            onUpdated={onAdjustmentUpdated}
            submitLabel="Add credit"
            taxAdjustments={taxAdjustments}
            taxYearId={taxYear.id}
            taxYearNumber={taxYear.year}
            title="Credits"
          />
        </div>
      )
    case 'state':
      return (
        <div className="space-y-5">
          <SectionHeader
            description="Track federal and state withholding, estimated payments, and vouchers separately from identity and residency setup."
            title="Tax payments"
          />
          <TaxPaymentsCard
            onCreated={onPaymentCreated}
            onDeleted={onPaymentDeleted}
            onUpdated={onPaymentUpdated}
            taxPayments={taxPayments}
            taxYearId={taxYear.id}
            taxYearNumber={taxYear.year}
          />
        </div>
      )
    case 'review':
      return (
        <TaxYearWorkspaceReviewSection
          dashboard={dashboard}
          projection={projection}
          timelineWarnings={timelineWarnings}
        />
      )
    case 'filing':
      return <TaxYearWorkspaceFilingSection />
    default:
      return (
        <TaxYearWorkspaceOverviewSection
          dashboard={dashboard}
          incomeEvents={incomeEvents}
          onSectionChange={onSectionChange}
          projection={projection}
          taxAdjustments={taxAdjustments}
        />
      )
  }
}
