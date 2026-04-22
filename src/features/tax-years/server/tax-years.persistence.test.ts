import { describe, expect, it, vi } from 'vitest'

import { persistTaxYearWorkspace } from './tax-years.persistence'

describe('persistTaxYearWorkspace', () => {
  it('inserts the tax year and the scoped profile row', async () => {
    const taxYearInsert = vi.fn().mockResolvedValue(undefined)
    const profileInsert = vi.fn().mockResolvedValue(undefined)
    const db = {
      insert: vi
        .fn()
        .mockReturnValueOnce({ values: taxYearInsert })
        .mockReturnValueOnce({ values: profileInsert }),
      delete: vi.fn(),
    }

    await persistTaxYearWorkspace({
      db,
      record: {
        id: 'year-1',
        userId: 'user-1',
        year: 2026,
        label: '2026 Tax Year',
        status: 'planning',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      },
    })

    expect(taxYearInsert).toHaveBeenCalledTimes(1)
    expect(profileInsert).toHaveBeenCalledWith({
      taxYearId: 'year-1',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    })
  })

  it('removes the tax year when the profile insert fails', async () => {
    const taxYearInsert = vi.fn().mockResolvedValue(undefined)
    const profileInsert = vi.fn().mockRejectedValue(new Error('profile insert failed'))
    const deleteWhere = vi.fn().mockResolvedValue(undefined)
    const db = {
      insert: vi
        .fn()
        .mockReturnValueOnce({ values: taxYearInsert })
        .mockReturnValueOnce({ values: profileInsert }),
      delete: vi.fn().mockReturnValue({ where: deleteWhere }),
    }

    await expect(persistTaxYearWorkspace({
      db,
      record: {
        id: 'year-1',
        userId: 'user-1',
        year: 2026,
        label: '2026 Tax Year',
        status: 'planning',
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      },
    })).rejects.toThrow('profile insert failed')

    expect(deleteWhere).toHaveBeenCalledTimes(1)
  })
})
