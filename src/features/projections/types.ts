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
  unsupportedItems: string[]
  assumptions: string[]
}
