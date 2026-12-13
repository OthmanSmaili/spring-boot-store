import { useMemo } from 'react'
import { useSettings } from './useSettings'

export function useFormatPrice() {
  const { data } = useSettings()
  const symbol = data?.currencySymbol ?? '$'
  return useMemo(() => {
    const number = new Intl.NumberFormat(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    return (value: number) => `${symbol}${number.format(Number(value))}`
  }, [symbol])
}
