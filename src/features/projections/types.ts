export interface JurisdictionProjectionSummary {
  liabilityCents: number
  paymentsCents: number
  deductionsAndAdjustmentsCents: number
  creditsCents: number
  refundOrDueCents: number
}

export interface JurisdictionProjectionBreakdown {
  methodLabel: string
  grossIncomeCents: number
  taxExemptIncomeCents: number
  deductionsAndAdjustmentsCents: number
  taxableBaseBeforeStandardDeductionCents: number
  standardDeductionCents: number
  taxableIncomeCents: number
  preferentialIncomeCents: number
  ordinaryIncomeCents: number
  grossLiabilityCents: number
  creditsCents: number
  paymentsCents: number
  refundOrDueCents: number
  calculationNotes: string[]
}

export interface StateProjectionSummary extends JurisdictionProjectionSummary {
  stateCode: string
  stateLabel: string
  breakdown: JurisdictionProjectionBreakdown
}

export interface ProjectionSummary {
  grossIncomeCents: number
  federalPaymentsCents: number
  statePaymentsCents: number
  deductionsAndAdjustmentsCents: number
  creditsCents: number
  projectedFederalLiabilityCents: number
  projectedStateLiabilityCents: number
  projectedTotalLiabilityCents: number
  projectedRefundOrDueCents: number
  federalSummary: JurisdictionProjectionSummary
  federalBreakdown: JurisdictionProjectionBreakdown
  stateSummaries: StateProjectionSummary[]
  unsupportedItems: string[]
  assumptions: string[]
}
