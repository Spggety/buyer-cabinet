import { describe, expect, it } from 'vitest'
import raw from '../data/order.json'
import { formatEta, formatMoney, formatName, positions } from './format'
import { baseOrder, summarize } from './order'
import { DEFAULT_SCENARIO, getScenario, SCENARIOS } from './scenarios'

const plain = (s: string) => s.replace(/\s/g, ' ')

describe('учебные данные', () => {
  it('сумма строки равна цене, умноженной на количество', () => {
    for (const i of baseOrder.items.filter((i) => i.status === 'matched')) {
      expect(i.lineTotalKopecks).toBe(i.quantity * i.unitPriceKopecks!)
    }
  })

  it('9 позиций из 10 дают 131 786 ₽', () => {
    const s = summarize(baseOrder.items)
    expect(s).toMatchObject({ totalCount: 10, pricedCount: 9, pendingCount: 1 })
    expect(s.totalKopecks).toBe(raw.totalKopecks)
    expect(plain(formatMoney(s.totalKopecks!))).toBe('131 786 ₽')
  })

})

describe('состояния', () => {
  it('без предложений итог неизвестен, а не равен нулю', () => {
    expect(summarize(getScenario('received').items).totalKopecks).toBeNull()
  })

  it('когда счёт доступен, сумма на странице совпадает с PDF', () => {
    for (const s of SCENARIOS.filter((s) => s.payment !== 'not_invoiced')) {
      expect(summarize(s.items).totalKopecks).toBe(13178600)
    }
  })

  it('подтверждённый заказ не содержит неподобранных позиций', () => {
    for (const s of SCENARIOS.filter((s) => s.stage === 'confirmed')) {
      expect(summarize(s.items)).toMatchObject({ pendingCount: 0, excludedCount: 1 })
    }
  })

  it('оплатить можно только подтверждённый заказ', () => {
    for (const s of SCENARIOS.filter((s) => s.payment === 'paid')) expect(s.stage).toBe('confirmed')
  })

  it('неизвестный адрес открывает состояние по умолчанию', () => {
    expect(getScenario('nope').id).toBe(DEFAULT_SCENARIO)
    expect(getScenario(null).id).toBe(DEFAULT_SCENARIO)
  })
})

describe('форматирование', () => {
  it('деньги, сроки, склонения', () => {
    expect(plain(formatMoney(203850))).toBe('2 038,50 ₽')
    expect(plain(formatEta('5-7 рабочих дней после оплаты'))).toBe('5–7 рабочих дней после оплаты')
    expect(formatName('Труба Ду110, 3 м')).toBe('Труба Ду110, 3\u00a0м')
    expect([1, 2, 9].map((n) => plain(positions(n)))).toEqual(['1 позиция', '2 позиции', '9 позиций'])
  })
})
