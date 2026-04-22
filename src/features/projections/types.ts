export interface JurisdictionProjectionSummary {
  liabilityCents: number
  paymentsCents: number
  deductionsAndAdjustmentsCents: number
  creditsCents: number
  refundOrDueCents: number
}

export interface StateProjectionSummary extends JurisdictionProjectionSummary {
  stateCode: string
  stateLabel: string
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
  stateSummaries: StateProjectionSummary[]
  unsupportedItems: string[]
  assumptions: string[]
}
