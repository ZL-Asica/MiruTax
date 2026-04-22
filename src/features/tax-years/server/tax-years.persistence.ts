import { eq } from 'drizzle-orm'

import { taxYear, taxYearProfile } from '@/shared/db/schema'

interface InsertOperation {
  values: (value: unknown) => Promise<unknown>
}

interface DeleteOperation {
  where: (value: unknown) => Promise<unknown>
}

interface TaxYearPersistenceDb {
  insert: <TTable>(table: TTable) => InsertOperation
  delete: <TTable>(table: TTable) => DeleteOperation
}

interface PersistTaxYearWorkspaceOptions {
  db: TaxYearPersistenceDb
  record: {
    id: string
    userId: string
    year: number
    label: string
    status: 'planning'
    createdAt: Date
    updatedAt: Date
  }
}

export async function persistTaxYearWorkspace({
  db,
  record,
}: PersistTaxYearWorkspaceOptions) {
  await db.insert(taxYear).values(record)

  try {
    await db.insert(taxYearProfile).values({
      taxYearId: record.id,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    })
  }
  catch (error) {
    await db.delete(taxYear).where(eq(taxYear.id, record.id))
    throw error
  }
}
