/** Позиция заявки. Деньги храним в копейках, чтобы не терять точность. */
export interface OrderItem {
  id: number
  clientName: string
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  /** matched: есть предложение; pending: ещё подбираем; excluded: покупатель согласился продолжить без неё */
  status: 'matched' | 'pending' | 'excluded'
}

export interface Order {
  number: string
  payer: { name: string; inn: string; kpp: string; address: string; email: string }
  invoice: { number: string; filename: string }
  items: OrderItem[]
}

/** Этапы обработки заявки. Оплата сюда намеренно не входит. */
export type ProcessingStage = 'received' | 'matching' | 'approval' | 'confirmed'

/** Оплата: отдельная, независимая от обработки шкала. */
export type PaymentStatus = 'not_invoiced' | 'unpaid' | 'paid'
