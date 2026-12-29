import type { RefObject } from 'react'
import { STAGES, type Scenario, type ScenarioId } from '../domain/scenarios'

interface Props {
  scenario: Scenario
  headlineRef: RefObject<HTMLHeadingElement | null>
  onDecide: (id: ScenarioId) => void
}

const MARK = { done: '✓', current: '●', upcoming: '○' }
const STATE_LABEL = { done: 'готово', current: 'сейчас', upcoming: 'впереди' }

export function StatusPanel({ scenario, headlineRef, onDecide }: Props) {
  const current = STAGES.findIndex((s) => s.id === scenario.stage)
  const isFinal = current === STAGES.length - 1

  return (
    <section className="status" aria-labelledby="status-title">
      <div aria-live="polite">
        <h2 id="status-title" ref={headlineRef} tabIndex={-1}>
          {scenario.headline}
        </h2>
        <p>{scenario.description}</p>
      </div>

      <div className="action">
        <h3 className={scenario.action ? 'attention' : undefined}>{scenario.action ? 'Нужно ваше действие' : 'От вас сейчас ничего не нужно'}</h3>
        {scenario.action && <p>{scenario.action}</p>}
        {scenario.stage === 'approval' && (
          <div className="action-buttons">
            <button type="button" className="button" onClick={() => onDecide('awaiting-payment')}>
              Продолжить без тройника
            </button>
            <button type="button" className="button button-secondary" onClick={() => onDecide('matching')}>
              Искать дальше
            </button>
          </div>
        )}
      </div>

      <ol className="stages" aria-label="Обработка заявки">
        {STAGES.map((stage, index) => {
          const state = index < current || (isFinal && index === current) ? 'done' : index === current ? 'current' : 'upcoming'
          return (
            <li key={stage.id} className={`stage-${state}`} aria-current={index === current ? 'step' : undefined}>
              <span aria-hidden="true">{MARK[state]}</span>
              <span>
                {stage.title}
                <span className="sr-only">: {STATE_LABEL[state]}</span>
              </span>
            </li>
          )
        })}
      </ol>
      <p>
        <strong>Что дальше.</strong> {scenario.next}
      </p>
    </section>
  )
}
