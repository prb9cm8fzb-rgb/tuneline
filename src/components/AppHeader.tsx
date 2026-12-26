import { useLanguage } from '../i18n'

type Props = {
  step?: string
  onHome?: () => void
  onPause?: () => void
  onAbandon?: () => void
}

export default function AppHeader({ step, onHome, onPause, onAbandon }: Props) {
  const { t } = useLanguage()
  return (
    <header className="app-header">
      <button className="brand" onClick={onHome} aria-label={t.header.goHome}>
        <span className="brand-mark"><span /><span /><span /><span /><span /></span>
        <span className="brand-name">TuneLine</span>
      </button>
      <div className="header-center">{t.header.slogan}</div>
      <div className="header-right">
        {step && <div className="header-step">{step}</div>}
        {onPause && onAbandon && (
          <div className="header-game-controls">
            <button className="header-game-action" onClick={onPause}>{t.header.pause}</button>
            <button className="header-game-action header-game-abandon" onClick={onAbandon}>{t.header.abandon}</button>
          </div>
        )}
        {!step && <div className="header-step"><span className="live-dot">{t.header.localPlay}</span></div>}
      </div>
    </header>
  )
}
