import { formatMoney } from '../domain/format'
import type { OrderSummary } from '../domain/order'
import type { Scenario } from '../domain/scenarios'
import type { Order, PaymentStatus } from '../domain/types'

const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  not_invoiced: 'счёт ещё не выставлен',
  unpaid: 'ещё не поступила',
  paid: 'получена',
}

interface Props {
  scenario: Scenario
  summary: OrderSummary
  invoice: Order['invoice']
}

export function TotalPanel({ scenario, summary, invoice }: Props) {
  const hasInvoice = scenario.payment !== 'not_invoiced'

  return (
    <section className="total" aria-labelledby="total-title">
      <h2 id="total-title">{summary.pendingCount > 0 ? 'Предварительный итог' : 'Итог'}</h2>
      <p className="total-sum">
        {summary.totalKopecks === null ? 'Пока неизвестен' : formatMoney(summary.totalKopecks)}
      </p>
      <p>{scenario.totalNote}</p>

      <div className="invoice">
        <h2>{hasInvoice ? `Счёт ${invoice.number}` : 'Счёт'}</h2>
        <p>
          Оплата: <strong>{PAYMENT_LABEL[scenario.payment]}</strong>
        </p>
        <p>{scenario.invoiceNote}</p>
        {hasInvoice && (
          <>
            <a
              className="button"
              href={`${import.meta.env.BASE_URL}${invoice.filename}`}
              download={`Счёт ${invoice.number}.pdf`}
            >
              Скачать счёт (PDF)
            </a>
            <p className="small">Учебный документ, оплачивать его нельзя.</p>
          </>
        )}
      </div>
    </section>
  )
}
