import { baseOrder, excludePending, withoutOffers } from './order'
import type { OrderItem, PaymentStatus, ProcessingStage } from './types'

export const STAGES: { id: ProcessingStage; title: string }[] = [
  { id: 'received', title: 'Заявка получена' },
  { id: 'matching', title: 'Подбор товаров' },
  { id: 'approval', title: 'Согласование' },
  { id: 'confirmed', title: 'Заказ подтверждён' },
]

export type ScenarioId = 'received' | 'matching' | 'approval' | 'awaiting-payment' | 'paid'

/** Состояние страницы = этап обработки + статус оплаты + позиции + тексты для покупателя. */
export interface Scenario {
  id: ScenarioId
  demoLabel: string
  stage: ProcessingStage
  payment: PaymentStatus
  items: OrderItem[]
  headline: string
  description: string
  /** Что нужно от покупателя; null: ничего */
  action: string | null
  next: string
  totalNote: string
  invoiceNote: string
}

const { items } = baseOrder

export const SCENARIOS: Scenario[] = [
  {
    id: 'received',
    demoLabel: 'Получена',
    stage: 'received',
    payment: 'not_invoiced',
    items: withoutOffers(items),
    headline: 'Мы получили вашу заявку',
    description: 'В ней 10 позиций. Менеджер проверит список и начнёт подбирать товары у поставщиков.',
    action: null,
    next: 'Подберём товары и покажем здесь цены и сроки отгрузки.',
    totalNote: 'Посчитаем, когда подберём первые товары.',
    invoiceNote: 'Счёт появится здесь вместе с ценами.',
  },
  {
    id: 'matching',
    demoLabel: 'Подбор: 9 из 10',
    stage: 'matching',
    payment: 'unpaid',
    items,
    headline: 'Подобрали 9 из 10 позиций',
    description: 'Ищем у поставщиков последнюю: тройник DN160/110 45°. Остальные товары уже можно посмотреть.',
    action: null,
    next: 'Найдём тройник или предложим продолжить без него. Решение останется за вами.',
    totalNote: 'Это сумма за 9 позиций. Она вырастет, если мы подберём тройник DN160/110 45°.',
    invoiceNote: 'В счёте 9 подобранных позиций. С оплатой можно подождать: если состав изменится, выставим новый счёт.',
  },
  {
    id: 'approval',
    demoLabel: 'Нужно решение',
    stage: 'approval',
    payment: 'unpaid',
    items,
    headline: 'Решите, что делать с тройником',
    description: 'Пока не нашли у поставщиков тройник DN160/110 45°, 4 шт. Остальные 9 позиций готовы.',
    action: 'Продолжить без тройника или искать дальше?',
    next: 'Если продолжаем, счёт на 131\u00a0786\u00a0₽ станет окончательным. Если ищем, вернём заявку в подбор.',
    totalNote: 'Это сумма за 9 позиций. Она станет окончательной, если продолжить без тройника.',
    invoiceNote: 'В счёте 9 подобранных позиций. Оплачивайте его, только когда решите, что делать с тройником.',
  },
  {
    id: 'awaiting-payment',
    demoLabel: 'Ждём оплату',
    stage: 'confirmed',
    payment: 'unpaid',
    items: excludePending(items),
    headline: 'Заказ подтверждён, можно оплачивать',
    description: 'В заказе 9 позиций. Тройник DN160/110 45° в него не входит, как вы и решили.',
    action: 'Скачайте счёт и оплатите его.',
    next: 'Когда получим оплату, начнём отгрузку. Срок у каждой позиции свой.',
    totalNote: 'Окончательная сумма за 9 позиций.',
    invoiceNote: 'Состав и сумма счёта окончательные.',
  },
  {
    id: 'paid',
    demoLabel: 'Оплачено',
    stage: 'confirmed',
    payment: 'paid',
    items: excludePending(items),
    headline: 'Оплата получена, готовим отгрузку',
    description: 'Заказ из 9 позиций передан поставщикам.',
    action: null,
    next: 'Отгрузим товары в сроки, указанные у позиций. Заказ может прийти двумя частями.',
    totalNote: 'Окончательная сумма за 9 позиций.',
    invoiceNote: 'Счёт оплачен. Его можно скачать для бухгалтерии.',
  },
]

/** По умолчанию показываем состояние из учебных данных: 9 из 10. */
export const DEFAULT_SCENARIO: ScenarioId = 'matching'

export const getScenario = (id: string | null): Scenario =>
  SCENARIOS.find((s) => s.id === id) ?? SCENARIOS.find((s) => s.id === DEFAULT_SCENARIO)!
