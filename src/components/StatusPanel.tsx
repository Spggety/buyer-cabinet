import type { RefObject } from 'react'
import { STAGES, type Scenario, type ScenarioId } from '../domain/scenarios'

interface Props {
  scenario: Scenario
  headlineRef: RefObject<HTMLHeadingElement | null>
  onDecide: (id: ScenarioId) => void
}

export function StatusPanel({ scenario, headlineRef, onDecide }: Props) {
  return (
    <section className="panel status" aria-labelledby="status-title">
      <div aria-live="polite">
        <h2 id="status-title" ref={headlineRef} tabIndex={-1}>
          {scenario.headline}
        </h2>
        <p>{scenario.description}</p>
      </div>

      {scenario.action ? (
        <div className="action">
          <h3>Нужно ваше действие</h3>
          <p>{scenario.action}</p>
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
      ) : (
        <p className="no-action">От вас сейчас ничего не нужно.</p>
      )}
    </section>
  )
}

const STATE_LABEL = { done: 'готово', current: 'сейчас', upcoming: 'впереди' }

export function Roadmap({ scenario }: { scenario: Scenario }) {
  const current = STAGES.findIndex((s) => s.id === scenario.stage)
  const isFinal = current === STAGES.length - 1

  return (
    <section className="panel panel-wide" aria-labelledby="roadmap-title">
      <h2 id="roadmap-title">Обработка заявки</h2>
      <ol className="stages">
        {STAGES.map((stage, index) => {
          const state = index < current || isFinal ? 'done' : index === current ? 'current' : 'upcoming'
          return (
            <li key={stage.id} className={`stage stage-${state}`} aria-current={index === current ? 'step' : undefined}>
              <span className="stage-mark" aria-hidden="true">
                {state === 'done' ? '✓' : index + 1}
              </span>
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
