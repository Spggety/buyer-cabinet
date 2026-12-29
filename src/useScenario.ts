import { useCallback, useEffect, useState } from 'react'
import { getScenario, type ScenarioId } from './domain/scenarios'

const read = () => getScenario(new URLSearchParams(window.location.search).get('state'))

/** Состояние хранится в адресе (?state=paid): на каждое можно дать ссылку, работает «Назад». */
export function useScenario() {
  const [scenario, setScenario] = useState(read)

  useEffect(() => {
    const onPop = () => setScenario(read())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const select = useCallback((id: ScenarioId) => {
    const url = new URL(window.location.href)
    url.searchParams.set('state', id)
    window.history.pushState(null, '', url)
    setScenario(getScenario(id))
  }, [])

  return { scenario, select }
}
