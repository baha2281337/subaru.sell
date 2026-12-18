import type { CarModel, CarTrim } from './index'

export type ApiCarModel = CarModel & { trims: CarTrim[] }

export type ExchangeRate = {
  rate: number
  source: 'nbkr_reference' | 'manual'
  updatedAt: string
}

export type CreateLeadInput = {
  name: string
  phone: string
  modelSlug?: string
  message?: string
}

export type CreateLeadResponse = {
  id: number
  message: string
}
