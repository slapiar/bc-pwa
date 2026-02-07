import { useEffect, useMemo, useState } from 'react'
import './App.css'

type PendingProps = {
  approvalCode?: string
  expiresAt?: string
  onRetry: () => void
  isRefreshing: boolean
}

const formatCountdown = (expiresAt: string) => {
  const target = new Date(expiresAt)
  if (Number.isNaN(target.getTime())) return null

  const diffMs = target.getTime() - Date.now()
  if (diffMs <= 0) return 'Platnosť vypršala.'

  const totalSeconds = Math.floor(diffMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  if (minutes <= 0) {
    return `Vyprší za ${seconds}s.`
  }

  return `Vyprší za ${minutes}m ${seconds}s.`
}

const Pending = ({ approvalCode, expiresAt, onRetry, isRefreshing }: PendingProps) => {
  const [countdownText, setCountdownText] = useState<string | null>(null)

  const expiryLabel = useMemo(() => {
    if (!expiresAt) return null
    const date = new Date(expiresAt)
    if (Number.isNaN(date.getTime())) return null
    return date.toLocaleString('sk-SK')
  }, [expiresAt])

  useEffect(() => {
    if (!expiresAt) return

    const update = () => setCountdownText(formatCountdown(expiresAt))
    update()

    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [expiresAt])

  return (
    <div className="app-shell">
      <div className="panel">
        <h1>Čaká na schválenie adminom</h1>
        {approvalCode ? (
          <p>
            Kontrolné číslo: <strong>{approvalCode}</strong>
          </p>
        ) : null}
        {expiryLabel ? <p>Platnosť do: {expiryLabel}</p> : null}
        {countdownText ? <p>{countdownText}</p> : null}
        <button className="primary" onClick={onRetry} disabled={isRefreshing}>
          {isRefreshing ? 'Obnovujem...' : 'Skúsiť znova'}
        </button>
      </div>
    </div>
  )
}

export default Pending
