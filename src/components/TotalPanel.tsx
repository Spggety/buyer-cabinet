import { formatMoney } from '../domain/format'
import type { OrderSummary } from '../domain/order'
import type { Scenario } from '../domain/scenarios'
import type { Order, PaymentStatus } from '../domain/types'

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  not_invoiced: 'счёт ещё не выставлен',
  unpaid: 'ещё не поступила',
  paid: 'получена',
}

export function TotalPanel({ scenario, summary }: { scenario: Scenario; summary: OrderSummary }) {
  return (
    <section className="panel" aria-labelledby="total-title">
      <h2 id="total-title">{summary.pendingCount > 0 ? 'Предварительный итог' : 'Итог'}</h2>
      <p className="total-sum">
        {summary.totalKopecks === null ? 'Пока неизвестен' : formatMoney(summary.totalKopecks)}
      </p>
      <p>{scenario.totalNote}</p>
    </section>
  )
}

export function InvoicePanel({ scenario, invoice }: { scenario: Scenario; invoice: Order['invoice'] }) {
  const hasInvoice = scenario.payment !== 'not_invoiced'

  return (
    <section className="panel panel-wide invoice" aria-labelledby="invoice-title">
      <div>
        <h2 id="invoice-title">{hasInvoice ? `Счёт ${invoice.number}` : 'Счёт'}</h2>
        <p>
          Оплата: <strong>{PAYMENT_LABEL[scenario.payment]}</strong>
        </p>
        <p>{scenario.invoiceNote}</p>
      </div>
      {hasInvoice && (
        <div className="invoice-download">
          <a
            className="button"
            href={`${import.meta.env.BASE_URL}${invoice.filename}`}
            download={`Счёт ${invoice.number}.pdf`}
          >
            Скачать счёт (PDF)
          </a>
          <p className="small">Учебный документ, оплачивать его нельзя.</p>
        </div>
      )}
    </section>
  )
}
