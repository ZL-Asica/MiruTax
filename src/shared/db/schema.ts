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

export const taxProfile = sqliteTable('tax_profile', {
  userId: text('user_id')
    .primaryKey()
    .references(() => user.id, { onDelete: 'cascade' }),
  filingStatus: text('filing_status', { enum: filingStatusValues }),
  federalTaxResidence: text('federal_tax_residence', {
    enum: federalTaxResidenceValues,
  }),
  visaCategory: text('visa_category', { enum: visaCategoryValues }),
  homeState: text('home_state'),
  workState: text('work_state'),
  createdAt,
  updatedAt,
}, table => [
  index('tax_profile_user_id_idx').on(table.userId),
])
