const NBSP = '\u00a0'

/** 13178600 -> «131 786 ₽»; копейки показываем, только если они есть. */
export function formatMoney(kopecks: number): string {
  const digits = kopecks % 100 === 0 ? 0 : 2
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(kopecks / 100)
}

/** «2-3 рабочих дня» -> «2–3 рабочих дня» с неразрывным пробелом после чисел */
export const formatEta = (eta: string): string =>
  eta.replace(/(\d+)-(\d+) /, `$1–$2${NBSP}`)

/** Не даём единице оторваться от числа при переносе: «3 м», «3000 мм» */
export const formatName = (name: string): string => name.replace(/(\d) (мм|м)(?=$|[\s,])/g, `$1${NBSP}$2`)

const plural = new Intl.PluralRules('ru-RU')

export function pluralize(n: number, one: string, few: string, many: string): string {
  const form = plural.select(n)
  return `${n}${NBSP}${form === 'one' ? one : form === 'few' ? few : many}`
}

export const positions = (n: number) => pluralize(n, 'позиция', 'позиции', 'позиций')
