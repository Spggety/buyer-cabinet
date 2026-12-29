import raw from '../data/order.json'
import type { Order, OrderItem } from './types'

/** Учебные данные организатора без изменений: src/data/order.json */
export const baseOrder = raw as Order

export interface OrderSummary {
  totalCount: number
  pricedCount: number
  pendingCount: number
  excludedCount: number
  /** null, пока не оценена ни одна позиция: это «неизвестно», а не 0 ₽ */
  totalKopecks: number | null
}

export function summarize(items: OrderItem[]): OrderSummary {
  const priced = items.filter((i) => i.status === 'matched' && i.lineTotalKopecks !== null)
  return {
    totalCount: items.length,
    pricedCount: priced.length,
    pendingCount: items.filter((i) => i.status === 'pending').length,
    excludedCount: items.filter((i) => i.status === 'excluded').length,
    totalKopecks: priced.length
      ? priced.reduce((sum, i) => sum + (i.lineTotalKopecks ?? 0), 0)
      : null,
  }
}

/** Заявка до начала подбора: предложений поставщика ещё нет. */
export const withoutOffers = (items: OrderItem[]): OrderItem[] =>
  items.map((i) => ({
    ...i,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
  }))

/** Покупатель согласился продолжить без неподобранных позиций. */
export const excludePending = (items: OrderItem[]): OrderItem[] =>
  items.map((i) => (i.status === 'pending' ? { ...i, status: 'excluded' } : i))

