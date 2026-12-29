import { formatEta, formatMoney, formatName, positions } from '../domain/format'
import type { OrderSummary } from '../domain/order'
import type { Scenario } from '../domain/scenarios'
import type { OrderItem, ProcessingStage } from '../domain/types'

interface Props {
  scenario: Scenario
  summary: OrderSummary
}

function coverageText(
  { totalCount, pricedCount, pendingCount, excludedCount }: OrderSummary,
  stage: ProcessingStage,
): string {
  if (stage === 'approval') return `Подобрано ${pricedCount} из ${totalCount}, по остальным ждём вашего решения`
  if (pricedCount === 0) return `${positions(totalCount)} в заявке, подбор ещё не начался`
  if (pendingCount > 0) return `Подобрано ${pricedCount} из ${totalCount}, ещё ${pendingCount} в подборе`
  return `${positions(pricedCount)} в заказе, ${excludedCount} не вошла`
}

function missingOfferText(item: OrderItem, stage: ProcessingStage): string {
  if (stage === 'received') return 'Скоро начнём подбор'
  if (stage === 'approval') return 'Пока не нашли, ждём вашего решения'
  return item.status === 'excluded' ? 'Не нашли, в заказ не входит' : 'Ещё подбираем'
}

export function ItemList({ scenario, summary }: Props) {
  return (
    <section className="items" aria-labelledby="items-title">
      <h2 id="items-title">Товары</h2>
      <p className="muted">{coverageText(summary, scenario.stage)}</p>

      <div className="item-head" aria-hidden="true">
        <span>№</span>
        <span>Вы просили</span>
        <span>Предлагаем</span>
        <span className="num">Кол-во</span>
        <span className="num">Цена</span>
        <span className="num">Сумма</span>
        <span>Отгрузка</span>
      </div>
      <ol>
        {scenario.items.map((item) => (
          <Item key={item.id} item={item} stage={scenario.stage} />
        ))}
      </ol>
    </section>
  )
}

function Item({ item, stage }: { item: OrderItem; stage: ProcessingStage }) {
  const excluded = item.status === 'excluded'
  const needsAttention = item.status === 'pending' && stage !== 'received'

  return (
    <li className="item">
      <span className="item-number">{item.id}</span>
      <dl>
        <div className="wide">
          <dt>Вы просили</dt>
          <dd>{formatName(item.clientName)}</dd>
        </div>
        <div className="wide">
          <dt>Предлагаем</dt>
          <dd className={needsAttention ? 'attention' : item.supplierName ? undefined : 'muted'}>
            {item.supplierName ? formatName(item.supplierName) : missingOfferText(item, stage)}
          </dd>
        </div>
        <div className="num">
          <dt>Кол-во</dt>
          <dd>
            {item.quantity}&nbsp;{item.unit}
          </dd>
        </div>
        {item.unitPriceKopecks !== null && item.lineTotalKopecks !== null ? (
          <>
            <div className="num">
              <dt>Цена</dt>
              <dd>{formatMoney(item.unitPriceKopecks)}</dd>
            </div>
            <div className="num">
              <dt>Сумма</dt>
              <dd>{formatMoney(item.lineTotalKopecks)}</dd>
            </div>
          </>
        ) : (
          <div className="num no-price">
            <dt>Цена и сумма</dt>
            <dd className="muted">{excluded ? 'Не входит в счёт' : 'После подбора'}</dd>
          </div>
        )}
        {!excluded && (
          <div className="wide">
            <dt>Отгрузка</dt>
            <dd className={item.shippingEta ? undefined : 'muted'}>
              {item.shippingEta ? formatEta(item.shippingEta) : 'Пока неизвестна'}
            </dd>
          </div>
        )}
      </dl>
    </li>
  )
}
