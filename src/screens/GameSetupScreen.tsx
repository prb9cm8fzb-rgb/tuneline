import type { FragmentDuration, GameSettings, YearTolerance } from '../models/gameTypes'
import PrimaryButton from '../components/PrimaryButton'
import { useLanguage } from '../i18n'

export default function GameSetupScreen({ settings, onSettingsChange, onContinue, onCancel }: {
  settings: GameSettings
  onSettingsChange: (settings: GameSettings) => void
  onContinue: () => void
  onCancel: () => void
}) {
  const { t } = useLanguage()
  const songCounts = [5, 10, 15, 20]
  const durations: FragmentDuration[] = [10, 20, 30, 40, 50]
  const tolerances: YearTolerance[] = [0, 1, 2, 3]
  const totalSongs = settings.numberOfTeams * settings.songsPerTeam
  const shortestMinutes = Math.round(totalSongs * 0.6)
  const longestMinutes = Math.round(totalSongs * 0.75)
  const toleranceLabel = settings.yearTolerance === 0
    ? t.setup.exactYear
    : t.setup.yearToleranceValue(settings.yearTolerance)

  return (
    <div className="setup-overlay"><div className="setup-panel"><button className="close-button" onClick={onCancel} aria-label={t.setup.cancel}>×</button>
      <div className="step-kicker">{t.setup.step}</div><h2>{t.setup.title}</h2>
      <div className="setting-group team-count-group"><span className="setting-label">{t.setup.numberOfTeams}</span><div className="team-count-options">{Array.from({ length: 6 }, (_, index) => index + 1).map((count) => <button type="button" key={count} aria-pressed={settings.numberOfTeams === count} className={settings.numberOfTeams === count ? 'selected' : ''} onClick={() => onSettingsChange({ ...settings, numberOfTeams: count })}>{count}</button>)}</div></div>
      <div className="setting-group"><span className="setting-label">{t.setup.songsPerTeam}</span><div className="segmented-control song-count-control">{songCounts.map((count) => <button type="button" key={count} aria-pressed={settings.songsPerTeam === count} className={settings.songsPerTeam === count ? 'selected' : ''} onClick={() => onSettingsChange({ ...settings, songsPerTeam: count })}>{count}</button>)}</div></div>
      <div className="setting-group"><span className="setting-label">{t.setup.fragmentLength}</span><div className="segmented-control">{durations.map((duration) => <button type="button" key={duration} aria-pressed={settings.fragmentDuration === duration} className={settings.fragmentDuration === duration ? 'selected' : ''} onClick={() => onSettingsChange({ ...settings, fragmentDuration: duration })}>{duration}<small>{t.setup.seconds}</small></button>)}</div></div>
      <div className="setting-group"><span className="setting-label">{t.setup.yearTolerance}</span><div className="tolerance-options">{tolerances.map((tolerance) => <button type="button" key={tolerance} aria-pressed={settings.yearTolerance === tolerance} className={settings.yearTolerance === tolerance ? 'selected' : ''} onClick={() => onSettingsChange({ ...settings, yearTolerance: tolerance })}>{tolerance === 0 ? t.setup.exactYear : t.setup.yearToleranceValue(tolerance)}</button>)}</div></div>
      <div className="setup-note"><span>✦</span> {t.setup.pointsPerTeam(settings.songsPerTeam * 4)}</div>
      <div className="setup-summary" aria-live="polite">
        <p>{t.setup.teamCount(settings.numberOfTeams)} · {settings.songsPerTeam} {t.setup.songsEach} · {settings.fragmentDuration} {t.setup.seconds} · {toleranceLabel}</p>
        <strong>{t.setup.timeEstimate(shortestMinutes, longestMinutes)}</strong>
      </div>
      <PrimaryButton onClick={onContinue}>{t.setup.next} <span>↗</span></PrimaryButton>
    </div></div>
  )
}
