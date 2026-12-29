import { useRef } from 'react'
import { DemoBar } from './components/DemoBar'
import { ItemList } from './components/ItemList'
import { PayerDetails } from './components/PayerDetails'
import { Roadmap, StatusPanel } from './components/StatusPanel'
import { InvoicePanel, TotalPanel } from './components/TotalPanel'
import { baseOrder, summarize } from './domain/order'
import type { ScenarioId } from './domain/scenarios'
import { useScenario } from './useScenario'

export function App() {
  const { scenario, select } = useScenario()
  const headlineRef = useRef<HTMLHeadingElement>(null)
  const summary = summarize(scenario.items)

  // Кнопки решения исчезают после нажатия, поэтому переводим фокус на новый статус.
  const decide = (id: ScenarioId) => {
    select(id)
    headlineRef.current?.focus()
  }

  return (
    <>
      <DemoBar current={scenario.id} onSelect={select} />
      <main className="page">
        <div className="tinted overview">
          <header>
            <h1>Заявка № {baseOrder.number}</h1>
            <p className="muted">{baseOrder.payer.name}</p>
          </header>
          <StatusPanel scenario={scenario} headlineRef={headlineRef} onDecide={decide} />
          <TotalPanel scenario={scenario} summary={summary} />
          <Roadmap scenario={scenario} />
          <InvoicePanel scenario={scenario} invoice={baseOrder.invoice} />
        </div>
        <ItemList scenario={scenario} summary={summary} />
        <PayerDetails payer={baseOrder.payer} />
      </main>
    </>
  )
}
