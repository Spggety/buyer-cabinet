import { SCENARIOS, type ScenarioId } from '../domain/scenarios'

interface Props {
  current: ScenarioId
  onSelect: (id: ScenarioId) => void
}

/** Инструмент проверяющего. В настоящем кабинете этой панели не будет. */
export function DemoBar({ current, onSelect }: Props) {
  return (
    <aside className="demo" aria-label="Переключатель состояний прототипа">
      <div className="demo-inner">
        <p>Учебный прототип. Посмотрите заявку на разных этапах:</p>
        <div className="demo-options">
          {SCENARIOS.map((s) => (
            <button key={s.id} type="button" aria-pressed={s.id === current} onClick={() => onSelect(s.id)}>
              {s.demoLabel}
            </button>
          ))}
        </div>
      </div>
    </aside>
  )
}
