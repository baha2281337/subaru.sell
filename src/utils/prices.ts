const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
const kgsFormatter = new Intl.NumberFormat('ru-KG', { maximumFractionDigits: 0 })

export const formatUsd = (amount: number) => usdFormatter.format(amount)
export const formatKgs = (amount: number) => kgsFormatter.format(amount) + ' сом'
