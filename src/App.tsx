import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { refreshAuth, requestAccess } from './api'
import AppShell from './AppShell'
import Onboarding from './Onboarding'
import Pending from './Pending'

type AuthMode = 'booting' | 'onboarding' | 'pending' | 'authenticated'

type PendingInfo = {
  approvalCode?: string
  expiresAt?: string
}

function App() {
  const [mode, setMode] = useState<AuthMode>('booting')
  const [pendingInfo, setPendingInfo] = useState<PendingInfo>({})
  const [nickname, setNickname] = useState(
    () => localStorage.getItem('bc_nickname') ?? '',
  )
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const trimmedNickname = useMemo(() => nickname.trim(), [nickname])

  useEffect(() => {
    let isMounted = true

    const boot = async () => {
      try {
        const response = await refreshAuth()
        if (!isMounted) return

        if (response.status === 'active') {
          setMode('authenticated')
          setErrorMessage(null)
          return
        }

        if (response.status === 'pending') {
          setPendingInfo({
            approvalCode: response.approval_code,
            expiresAt: response.expires_at,
          })
          setMode('pending')
          setErrorMessage(null)
          return
        }

        if (response.status === 'denied') {
          setErrorMessage('Prístup bol zamietnutý. Skúste to znova.')
        }

        setMode('onboarding')
      } catch (error) {
        if (!isMounted) return
        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Nepodarilo sa overiť prístup. Skúste to znova.',
        )
        setMode('onboarding')
      }
    }

    boot()

    return () => {
      isMounted = false
    }
  }, [])

  const handleRequestAccess = async () => {
    if (!trimmedNickname) {
      setErrorMessage('Nickname je povinný.')
      return
    }

    if (trimmedNickname.length > 32) {
      setErrorMessage('Nickname je príliš dlhý (max 32 znakov).')
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const response = await requestAccess(trimmedNickname)
      localStorage.setItem('bc_nickname', trimmedNickname)

      if (response.status === 'active') {
        setMode('authenticated')
        return
      }

      setPendingInfo({
        approvalCode: response.approval_code,
        expiresAt: response.expires_at,
      })
      setMode('pending')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Nepodarilo sa odoslať požiadavku.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    setErrorMessage(null)

    try {
      const response = await refreshAuth()

      if (response.status === 'active') {
        setMode('authenticated')
        return
      }

      if (response.status === 'pending') {
        setPendingInfo({
          approvalCode: response.approval_code,
          expiresAt: response.expires_at,
        })
        setMode('pending')
        return
      }

      setErrorMessage('Prístup bol zamietnutý. Skúste to znova.')
      setMode('onboarding')
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Nepodarilo sa obnoviť prístup.',
      )
    } finally {
      setIsRefreshing(false)
    }
  }

  if (mode === 'authenticated') {
    return <AppShell />
  }

  if (mode === 'pending') {
    return (
      <Pending
        approvalCode={pendingInfo.approvalCode}
        expiresAt={pendingInfo.expiresAt}
        onRetry={handleRefresh}
        isRefreshing={isRefreshing}
      />
    )
  }

  if (mode === 'onboarding') {
    return (
      <Onboarding
        nickname={nickname}
        onNicknameChange={setNickname}
        onSubmit={handleRequestAccess}
        errorMessage={errorMessage}
        isSubmitting={isSubmitting}
      />
    )
  }

  return (
    <div className="app-shell">
      <div className="panel">
        <p>Načítavam overenie prístupu...</p>
      </div>
    </div>
  )
}

export default App
