import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

const createdAt = integer('created_at', { mode: 'timestamp_ms' })
  .notNull()
  .default(sql`(unixepoch() * 1000)`)

const updatedAt = integer('updated_at', { mode: 'timestamp_ms' })
  .notNull()
  .default(sql`(unixepoch() * 1000)`)

export const user = sqliteTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  emailVerified: integer('email_verified', { mode: 'boolean' })
    .notNull()
    .default(false),
  image: text('image'),
  createdAt,
  updatedAt,
}, table => [
  uniqueIndex('user_email_unique').on(table.email),
])

export const session = sqliteTable('session', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  token: text('token').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt,
  updatedAt,
}, table => [
  uniqueIndex('session_token_unique').on(table.token),
  index('session_user_id_idx').on(table.userId),
])

export const account = sqliteTable('account', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  accessTokenExpiresAt: integer('access_token_expires_at', {
    mode: 'timestamp_ms',
  }),
  refreshTokenExpiresAt: integer('refresh_token_expires_at', {
    mode: 'timestamp_ms',
  }),
  scope: text('scope'),
  idToken: text('id_token'),
  password: text('password'),
  createdAt,
  updatedAt,
}, table => [
  uniqueIndex('account_provider_account_unique').on(
    table.providerId,
    table.accountId,
  ),
  index('account_user_id_idx').on(table.userId),
])

export const verification = sqliteTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp_ms' }).notNull(),
  createdAt,
  updatedAt,
}, table => [
  uniqueIndex('verification_identifier_value_unique').on(
    table.identifier,
    table.value,
  ),
])

export const taxYearStatuses = ['planning', 'active', 'archived', 'filed'] as const

export const taxYear = sqliteTable('tax_year', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  year: integer('year').notNull(),
  status: text('status', { enum: taxYearStatuses })
    .notNull()
    .default('planning'),
  label: text('label'),
  createdAt,
  updatedAt,
}, table => [
  uniqueIndex('tax_year_user_year_unique').on(table.userId, table.year),
  index('tax_year_user_id_idx').on(table.userId),
])

export const filingStatusValues = [
  'single',
  'married-joint',
  'married-separate',
  'head-of-household',
  'qualifying-surviving-spouse',
] as const

export const citizenshipStatusValues = [
  'alien',
  'us-citizen',
  'pr-resident',
] as const

export const federalTaxResidenceValues = [
  'nra',
  'ra',
  'us-citizen',
  'pr-resident',
] as const

export const visaCategoryValues = [
  'none',
  'f1',
  'j1',
  'h1b',
  'other',
] as const

export const taxYearProfile = sqliteTable('tax_year_profile', {
  taxYearId: text('tax_year_id')
    .primaryKey()
    .references(() => taxYear.id, { onDelete: 'cascade' }),
  filingStatus: text('filing_status', { enum: filingStatusValues }),
  citizenshipStatus: text('citizenship_status', {
    enum: citizenshipStatusValues,
  }),
  federalTaxResidence: text('federal_tax_residence', {
    enum: federalTaxResidenceValues,
  }),
  hasGreenCard: integer('has_green_card', { mode: 'boolean' }),
  visaCategory: text('visa_category', { enum: visaCategoryValues }),
  isStudent: integer('is_student', { mode: 'boolean' }),
  substantialPresenceDaysCurrentYear: integer('substantial_presence_days_current_year'),
  substantialPresenceDaysPriorYear: integer('substantial_presence_days_prior_year'),
  substantialPresenceDaysSecondPriorYear: integer('substantial_presence_days_second_prior_year'),
  homeState: text('home_state'),
  workState: text('work_state'),
  createdAt,
  updatedAt,
}, table => [
  index('tax_year_profile_tax_year_id_idx').on(table.taxYearId),
])

export const residencyJurisdictionValues = ['federal', 'state'] as const
export const stateTaxTreatmentValues = [
  'graduated',
  'flat',
  'capital-gains-only',
  'no-income-tax',
  'custom',
] as const

export const residencyPeriod = sqliteTable('residency_period', {
  id: text('id').primaryKey(),
  taxYearId: text('tax_year_id')
    .notNull()
    .references(() => taxYear.id, { onDelete: 'cascade' }),
  jurisdiction: text('jurisdiction', { enum: residencyJurisdictionValues }).notNull(),
  status: text('status').notNull(),
  stateCode: text('state_code'),
  sourceStateCode: text('source_state_code'),
  startDate: integer('start_date', { mode: 'timestamp_ms' }).notNull(),
  endDate: integer('end_date', { mode: 'timestamp_ms' }).notNull(),
  stateTaxTreatment: text('state_tax_treatment', { enum: stateTaxTreatmentValues }),
  stateStandardDeductionCents: integer('state_standard_deduction_cents'),
  stateFlatRateBasisPoints: integer('state_flat_rate_basis_points'),
  stateCapitalGainsRateBasisPoints: integer('state_capital_gains_rate_basis_points'),
  notes: text('notes'),
  createdAt,
  updatedAt,
}, table => [
  index('residency_period_tax_year_id_idx').on(table.taxYearId),
  index('residency_period_tax_year_start_idx').on(table.taxYearId, table.startDate),
])

export const incomeCategoryValues = [
  'salary',
  'bonus',
  'interest',
  'dividends',
  'qualified-dividends',
  'short-term-capital-gains',
  'long-term-capital-gains',
  'tax-exempt-interest',
  'other-income',
] as const

export const incomeEvent = sqliteTable('income_event', {
  id: text('id').primaryKey(),
  taxYearId: text('tax_year_id')
    .notNull()
    .references(() => taxYear.id, { onDelete: 'cascade' }),
  category: text('category', { enum: incomeCategoryValues }).notNull(),
  amountCents: integer('amount_cents').notNull(),
  eventDate: integer('event_date', { mode: 'timestamp_ms' }).notNull(),
  acquiredDate: integer('acquired_date', { mode: 'timestamp_ms' }),
  sourceState: text('source_state'),
  qualifiedDividendAmountCents: integer('qualified_dividend_amount_cents'),
  federalWithholdingCents: integer('federal_withholding_cents'),
  stateWithholdingCents: integer('state_withholding_cents'),
  socialSecurityTaxCents: integer('social_security_tax_cents'),
  medicareTaxCents: integer('medicare_tax_cents'),
  isFicaExempt: integer('is_fica_exempt', { mode: 'boolean' })
    .notNull()
    .default(false),
  description: text('description'),
  notes: text('notes'),
  createdAt,
  updatedAt,
}, table => [
  index('income_event_tax_year_id_idx').on(table.taxYearId),
  index('income_event_tax_year_date_idx').on(table.taxYearId, table.eventDate),
])

export const taxPaymentTypeValues = ['withholding', 'estimated-payment'] as const

export const taxPayment = sqliteTable('tax_payment', {
  id: text('id').primaryKey(),
  taxYearId: text('tax_year_id')
    .notNull()
    .references(() => taxYear.id, { onDelete: 'cascade' }),
  type: text('type', { enum: taxPaymentTypeValues }).notNull(),
  jurisdiction: text('jurisdiction', { enum: residencyJurisdictionValues }).notNull(),
  amountCents: integer('amount_cents').notNull(),
  eventDate: integer('event_date', { mode: 'timestamp_ms' }).notNull(),
  stateCode: text('state_code'),
  label: text('label'),
  notes: text('notes'),
  createdAt,
  updatedAt,
}, table => [
  index('tax_payment_tax_year_id_idx').on(table.taxYearId),
  index('tax_payment_tax_year_date_idx').on(table.taxYearId, table.eventDate),
])

export const taxAdjustmentKindValues = [
  'credit',
  'deduction',
  'adjustment',
  'manual-override',
] as const

export const taxAdjustmentStateScopeValues = [
  'none',
  'residency-state-at-date',
  'specific-state',
  'all-residency-states',
] as const

export const taxAdjustment = sqliteTable('tax_adjustment', {
  id: text('id').primaryKey(),
  taxYearId: text('tax_year_id')
    .notNull()
    .references(() => taxYear.id, { onDelete: 'cascade' }),
  kind: text('kind', { enum: taxAdjustmentKindValues }).notNull(),
  amountCents: integer('amount_cents').notNull(),
  eventDate: integer('event_date', { mode: 'timestamp_ms' }).notNull(),
  label: text('label').notNull(),
  appliesToFederal: integer('applies_to_federal', { mode: 'boolean' })
    .notNull()
    .default(true),
  stateScope: text('state_scope', { enum: taxAdjustmentStateScopeValues })
    .notNull()
    .default('none'),
  stateCode: text('state_code'),
  notes: text('notes'),
  createdAt,
  updatedAt,
}, table => [
  index('tax_adjustment_tax_year_id_idx').on(table.taxYearId),
  index('tax_adjustment_tax_year_date_idx').on(table.taxYearId, table.eventDate),
])
