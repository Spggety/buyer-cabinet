import type { Order } from '../domain/types'

export function PayerDetails({ payer }: { payer: Order['payer'] }) {
  return (
    <section className="tinted payer" aria-labelledby="payer-title">
      <h2 id="payer-title">Плательщик</h2>
      <dl>
        <div>
          <dt>Компания</dt>
          <dd>{payer.name}</dd>
        </div>
        <div>
          <dt>ИНН</dt>
          <dd>{payer.inn}</dd>
        </div>
        <div>
          <dt>КПП</dt>
          <dd>{payer.kpp}</dd>
        </div>
        <div>
          <dt>Адрес</dt>
          <dd>{payer.address}</dd>
        </div>
        <div>
          <dt>Почта</dt>
          <dd>{payer.email}</dd>
        </div>
      </dl>
      <p className="small">Реквизиты вымышленные, учебные.</p>
    </section>
  )
}
