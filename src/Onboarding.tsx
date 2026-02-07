import './App.css'

type OnboardingProps = {
  nickname: string
  onNicknameChange: (value: string) => void
  onSubmit: () => void
  isSubmitting: boolean
  errorMessage: string | null
}

const Onboarding = ({
  nickname,
  onNicknameChange,
  onSubmit,
  isSubmitting,
  errorMessage,
}: OnboardingProps) => {
  return (
    <div className="app-shell">
      <div className="panel">
        <h1>Vitajte</h1>
        <p>Zadajte svoj nickname a požiadajte o prístup.</p>
        <label className="field">
          <span>Nickname</span>
          <input
            type="text"
            value={nickname}
            onChange={(event) => onNicknameChange(event.target.value)}
            maxLength={32}
            placeholder="napr. Dodo"
          />
        </label>
        {errorMessage ? <div className="alert">{errorMessage}</div> : null}
        <button
          className="primary"
          onClick={onSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting
            ? 'Odosielam...'
            : 'Zadaj svoj nickname a Pripoj sa'}
        </button>
      </div>
    </div>
  )
}

export default Onboarding
